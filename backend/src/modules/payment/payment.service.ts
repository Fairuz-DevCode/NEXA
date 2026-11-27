import crypto from "crypto";
import { PaymentModel } from "./payment.model.js";
import { OrderModel } from "../order/order.model.js";
import { snap, coreApi } from "../../config/midtrans.js";
import { BiteshipService } from "../shipping/biteship.service.js";
import { ShippingModel } from "../shipping/shipping.model.js";
import prisma from "../../config/prisma.js";
import env from "../../config/env.js";
import { CreatePaymentDTO, PaymentResponse } from "./payment.types.js";
import { AppError } from "../../utils/appError.js";
import logger from "../../utils/logger.js";

export class PaymentServices {
  static async createPayment(userId: number, { order_id, payment_type }: CreatePaymentDTO): Promise<PaymentResponse> {
    const order = await OrderModel.getOrderById(null, order_id);
    if (!order || order.user_id !== userId) {
      throw new AppError("Order not found", 404);
    }

    if (order.status !== "pending") {
      throw new AppError("Payment transaction already exists for this order or order is invalid", 400);
    }

    const existingPayment = await PaymentModel.getPaymentByOrderId(null, order_id);
    if (existingPayment && existingPayment.transaction_status === "settlement") {
      throw new AppError("Payment transaction already exists for this order or order is invalid", 400);
    }

    let paymentUrl = "";
    let snapToken = "";
    let vaNumber = "";
    let bankName = "";
    let billKey = "";
    let billerCode = "";
    let qrCodeUrl = "";
    let expiryTime = "";
    const serverKey = env.MIDTRANS_SERVER_KEY;

    if (serverKey && !serverKey.includes("xxxx")) {
      try {
        const user = await prisma.users.findUnique({ where: { id: userId } });
        const address = order.address_id ? await prisma.addresses.findUnique({ where: { id: order.address_id } }) : null;
        const transactionOrderId = existingPayment
          ? `${order.order_number}-${Date.now().toString().slice(-4)}`
          : order.order_number;
        const grossAmount = Math.round(Number(order.total_amount));

        // 1. DIRECT CORE API: Bank Transfer (BCA, BNI, BRI, Permata, CIMB, Manual)
        if (
          payment_type === "bca_va" ||
          payment_type === "bni_va" ||
          payment_type === "bri_va" ||
          payment_type === "permata_va" ||
          payment_type === "cimb_va" ||
          payment_type.startsWith("manual_")
        ) {
          const bank = payment_type.replace("_va", "").replace("manual_", "");
          bankName = bank.toUpperCase();
          const chargeRes = await coreApi.charge({
            payment_type: "bank_transfer",
            transaction_details: {
              order_id: transactionOrderId,
              gross_amount: grossAmount,
            },
            bank_transfer: {
              bank: bank === "cimb" ? "cimb" : bank === "permata" ? "permata" : bank,
            },
            customer_details: {
              first_name: user?.name || "Pelanggan",
              email: user?.email,
              phone: address?.phone || user?.phone || "08123456789",
            },
          });

          if (chargeRes.va_numbers && chargeRes.va_numbers.length > 0) {
            vaNumber = chargeRes.va_numbers[0].va_number;
          } else if (chargeRes.permata_va_number) {
            vaNumber = chargeRes.permata_va_number;
          }
          expiryTime = chargeRes.expiry_time || "";
          paymentUrl = JSON.stringify({
            payment_type,
            transaction_order_id: transactionOrderId,
            bank: bankName,
            va_number: vaNumber,
            expiry_time: expiryTime,
          });
        }
        // 2. DIRECT CORE API: Mandiri Bill Payment
        else if (payment_type === "mandiri_bill") {
          bankName = "MANDIRI";
          const chargeRes = await coreApi.charge({
            payment_type: "echannel",
            transaction_details: {
              order_id: transactionOrderId,
              gross_amount: grossAmount,
            },
            echannel: {
              bill_info1: "Pembayaran:",
              bill_info2: "Streetwear Order",
            },
            customer_details: {
              first_name: user?.name || "Pelanggan",
              email: user?.email,
              phone: address?.phone || user?.phone || "08123456789",
            },
          });

          billKey = chargeRes.bill_key || "";
          billerCode = chargeRes.biller_code || "70012";
          expiryTime = chargeRes.expiry_time || "";
          paymentUrl = JSON.stringify({
            payment_type,
            transaction_order_id: transactionOrderId,
            bank: bankName,
            bill_key: billKey,
            biller_code: billerCode,
            expiry_time: expiryTime,
          });
        }
        // 3. DIRECT CORE API: QRIS (GoPay, ShopeePay, OVO, Dana, LinkAja, All M-Banking)
        else if (payment_type === "qris") {
          const chargeRes = await coreApi.charge({
            payment_type: "qris",
            transaction_details: {
              order_id: transactionOrderId,
              gross_amount: grossAmount,
            },
            customer_details: {
              first_name: user?.name || "Pelanggan",
              email: user?.email,
              phone: address?.phone || user?.phone || "08123456789",
            },
          });

          const qrAction = chargeRes.actions?.find((a: any) => a.name === "generate-qr-code");
          qrCodeUrl = qrAction?.url || "";
          expiryTime = chargeRes.expiry_time || "";
          paymentUrl = JSON.stringify({
            payment_type,
            transaction_order_id: transactionOrderId,
            qr_code_url: qrCodeUrl,
            expiry_time: expiryTime,
          });
        }
        // 4. Default / Snap Gateway fallback
        else {
          const parameter = {
            transaction_details: {
              order_id: transactionOrderId,
              gross_amount: grossAmount,
            },
            customer_details: {
              first_name: user?.name || "Pelanggan",
              email: user?.email,
              phone: address?.phone || user?.phone || "08123456789",
            },
            credit_card: {
              secure: true,
            },
          };
          const transaction = await snap.createTransaction(parameter);
          paymentUrl = transaction.redirect_url;
          snapToken = transaction.token;
        }
      } catch (midtransErr: any) {
        console.error("Midtrans charge error:", midtransErr);
        const errorMessage =
          midtransErr?.ApiResponse?.status_message ||
          midtransErr?.message ||
          "Gagal memproses transaksi ke Midtrans";
        throw new AppError(`Midtrans Error: ${errorMessage}`, 502);
      }
    }

    let paymentRecord: any;
    if (existingPayment) {
      paymentRecord = await PaymentModel.updatePaymentDetails(null, order_id, {
        payment_type,
        transaction_status: "pending",
        payment_url: paymentUrl,
      });
    } else {
      paymentRecord = await PaymentModel.createPayment(null, {
        order_id,
        payment_type,
        transaction_status: "pending",
        payment_url: paymentUrl,
      });
    }

    return {
      id: paymentRecord.id,
      order_id: paymentRecord.order_id,
      payment_type: paymentRecord.payment_type,
      transaction_status: paymentRecord.transaction_status,
      payment_url: paymentRecord.payment_url,
      snap_token: snapToken || undefined,
      va_number: vaNumber || undefined,
      bank: bankName || undefined,
      bill_key: billKey || undefined,
      biller_code: billerCode || undefined,
      qr_code_url: qrCodeUrl || undefined,
      expiry_time: expiryTime || undefined,
      gross_amount: Number(order.total_amount),
      created_at: paymentRecord.created_at,
    };
  }

  static async processNotification(payload: any): Promise<void> {
    const { order_id, transaction_status, signature_key, gross_amount, status_code } = payload || {};

    if (!order_id || !transaction_status) {
      throw new AppError("Invalid signature or payload: order_id and transaction_status required", 400);
    }

    const serverKey = env.MIDTRANS_SERVER_KEY;
    const hasConfiguredServerKey = Boolean(
      serverKey &&
      !serverKey.includes("xxxx") &&
      serverKey !== "SB-Mid-server-placeholder"
    );

    if (hasConfiguredServerKey && signature_key) {
      if (!gross_amount || !status_code) {
        throw new AppError("Invalid payload: gross_amount and status_code required for signature check", 400);
      }

      const hash = crypto
        .createHash("sha512")
        .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
        .digest("hex");

      if (hash !== signature_key) {
        throw new AppError("Invalid Midtrans signature key", 400);
      }
    }

    // Midtrans Dashboard "Test notification URL" mengirim order_id diawali "payment_notif_test_"
    if (String(order_id).startsWith("payment_notif_test_")) {
      return;
    }

    const cleanOrderNumber = order_id.split("-").slice(0, 3).join("-");
    let order = await OrderModel.getOrderByNumber(null, cleanOrderNumber);

    if (!order) {
      if (!isNaN(Number(cleanOrderNumber))) {
        order = await OrderModel.getOrderById(null, parseInt(cleanOrderNumber, 10));
      }
    }

    if (!order) {
      // Coba cek dengan order_id utuh jika format custom
      order = await OrderModel.getOrderByNumber(null, String(order_id));
    }

    if (!order) {
      logger.warn("Midtrans webhook notification received for unknown order", { order_id, cleanOrderNumber });
      // Berikan respons 200/sukses ke webhook agar Midtrans tidak retry terus-menerus jika dummy test order
      return;
    }

    let mappedPaymentStatus = "pending";
    let targetOrderStatus = order.status;
    const fraudStatus = payload?.fraud_status;

    if (
      transaction_status === "settlement" ||
      (transaction_status === "capture" && (!fraudStatus || fraudStatus === "accept"))
    ) {
      mappedPaymentStatus = "settlement";
      targetOrderStatus = "paid";
    } else if (transaction_status === "expire") {
      mappedPaymentStatus = "expire";
      targetOrderStatus = "cancel";
    } else if (transaction_status === "cancel" || transaction_status === "deny") {
      mappedPaymentStatus = "cancel";
      targetOrderStatus = "cancel";
    }

    const shouldBookShipment = targetOrderStatus === "paid" && order.status !== "paid";

    await prisma.$transaction(async (tx) => {
      await PaymentModel.updatePaymentStatus(tx, order.id, mappedPaymentStatus);

      if (shouldBookShipment) {
        await OrderModel.updateOrderStatus(tx, order.id, "paid");
      } else if (targetOrderStatus === "cancel" && order.status !== "cancel") {
        await OrderModel.restoreStockForOrder(tx, order.id);
        await OrderModel.updateOrderStatus(tx, order.id, "cancel");
      }
    });

    // External API call runs after DB transaction commits to avoid holding DB locks or hitting Prisma's 5s timeout
    if (shouldBookShipment) {
      void PaymentServices.bookShipmentAfterPayment(order.id);
    }
  }

  private static async bookShipmentAfterPayment(orderId: number): Promise<void> {
    try {
      const fullOrder = await prisma.orders.findUnique({
        where: { id: orderId },
        include: { addresses: true, order_items: { include: { products: true } } },
      });
      if (!fullOrder) return;

      const user = await prisma.users.findUnique({ where: { id: fullOrder.user_id } });
      const shipment = await BiteshipService.createOrder({
        order_id: fullOrder.id,
        order_number: fullOrder.order_number,
        recipient_name: user?.name || "Pelanggan",
        recipient_phone: fullOrder.addresses?.phone || user?.phone || "08123456789",
        destination_address: `${fullOrder.addresses?.street_address || ""}, ${fullOrder.addresses?.city || ""}`,
        destination_postal_code: fullOrder.addresses?.postal_code || "61116",
        destination_latitude: fullOrder.addresses?.latitude,
        destination_longitude: fullOrder.addresses?.longitude,
        courier_company: "jne",
        courier_type: "reg",
        items: fullOrder.order_items.map((it: any) => ({
          name: it.product_name || it.products?.name || "Footwear",
          quantity: it.quantity,
          price: Number(it.price || 0),
        })),
      });

      if (shipment?.tracking_number) {
        await ShippingModel.upsertShipping(null, fullOrder.id, {
          courier: "JNE Reguler",
          tracking_number: shipment.tracking_number,
          shipping_status: "pending",
        });
      }
    } catch (err) {
      console.warn("Post-payment Biteship booking warning:", err);
    }
  }

  static async getPaymentDetail(userId: number, orderId: number, userRole = "customer"): Promise<PaymentResponse> {
    const order = await OrderModel.getOrderById(null, orderId);
    if (!order || (order.user_id !== userId && userRole !== "admin")) {
      throw new AppError("Payment details not found", 404);
    }

    const payment = await PaymentModel.getPaymentByOrderId(null, orderId);
    if (!payment) {
      throw new AppError("Payment details not found", 404);
    }

    let parsedExtra: any = {};
    if (payment.payment_url && payment.payment_url.startsWith("{")) {
      try {
        parsedExtra = JSON.parse(payment.payment_url);
      } catch {}
    }

    return {
      id: payment.id,
      order_id: payment.order_id,
      order_status: order.status,
      payment_type: payment.payment_type || "bank_transfer",
      transaction_status: payment.transaction_status || "pending",
      payment_url: payment.payment_url || "",
      transaction_order_id: parsedExtra.transaction_order_id,
      va_number: parsedExtra.va_number,
      bank: parsedExtra.bank,
      bill_key: parsedExtra.bill_key,
      biller_code: parsedExtra.biller_code,
      qr_code_url: parsedExtra.qr_code_url,
      expiry_time: parsedExtra.expiry_time,
      gross_amount: Number(order.total_amount),
      created_at: payment.created_at || new Date(),
    };
  }
}
