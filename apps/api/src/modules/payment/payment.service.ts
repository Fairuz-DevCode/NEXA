import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { transaction_status as PrismaTxStatus } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../../core/prisma/prisma.service';
import { MidtransService } from '../../integrations/midtrans/midtrans.service';
import { BiteshipService } from '../../integrations/biteship/biteship.service';
import { OrderService } from '../order/services/order.service';
import { CreatePaymentDto, MidtransNotificationDto } from './dto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly midtrans: MidtransService,
    private readonly biteship: BiteshipService,
    private readonly orderService: OrderService,
  ) {}

  async createPayment(userId: number, payload: CreatePaymentDto) {
    const { order_id, payment_type } = payload;

    const order = await this.prisma.orders.findUnique({
      where: { id: order_id },
    });

    if (!order || order.user_id !== userId) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== 'pending') {
      throw new BadRequestException(
        'Payment transaction already exists for this order or order is invalid',
      );
    }

    const existingPayment = await this.prisma.payments.findFirst({
      where: { order_id },
      orderBy: { created_at: 'desc' },
    });

    if (existingPayment && existingPayment.transaction_status === 'settlement') {
      throw new BadRequestException(
        'Payment transaction already exists for this order or order is invalid',
      );
    }

    let paymentUrl = '';
    let snapToken = '';
    let vaNumber = '';
    let bankName = '';
    let billKey = '';
    let billerCode = '';
    let qrCodeUrl = '';
    let expiryTime = '';

    if (this.midtrans.isConfigured()) {
      const [user, address] = await Promise.all([
        this.prisma.users.findUnique({ where: { id: userId } }),
        order.address_id
          ? this.prisma.addresses.findUnique({
              where: { id: order.address_id },
            })
          : Promise.resolve(null),
      ]);

      const transactionOrderId = existingPayment
        ? `${order.order_number}-${Date.now().toString().slice(-4)}`
        : order.order_number;
      const grossAmount = Math.round(Number(order.total_amount));

      const chargeResult = await this.midtrans.charge({
        paymentType: payment_type,
        transactionOrderId,
        grossAmount,
        customerDetails: {
          first_name: user?.name || 'Pelanggan',
          email: user?.email,
          phone: address?.phone || user?.phone || '08123456789',
        },
      });

      paymentUrl = chargeResult.paymentUrl;
      snapToken = chargeResult.snapToken;
      vaNumber = chargeResult.vaNumber;
      bankName = chargeResult.bankName;
      billKey = chargeResult.billKey;
      billerCode = chargeResult.billerCode;
      qrCodeUrl = chargeResult.qrCodeUrl;
      expiryTime = chargeResult.expiryTime;
    }

    const paymentRecord = existingPayment
      ? await this.prisma.payments.update({
          where: { id: existingPayment.id },
          data: {
            payment_type,
            transaction_status: 'pending',
            payment_url: paymentUrl,
          },
        })
      : await this.prisma.payments.create({
          data: {
            order_id,
            payment_type,
            transaction_status: 'pending',
            payment_url: paymentUrl,
          },
        });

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

  async processNotification(payload: MidtransNotificationDto) {
    const {
      order_id,
      transaction_status,
      signature_key,
      gross_amount,
      status_code,
    } = payload || {};

    if (!order_id || !transaction_status) {
      throw new BadRequestException(
        'Invalid signature or payload: order_id and transaction_status required',
      );
    }

    if (this.midtrans.isConfigured() && signature_key) {
      if (!gross_amount || !status_code) {
        throw new BadRequestException(
          'Invalid payload: gross_amount and status_code required for signature check',
        );
      }

      const isValidSignature = this.midtrans.verifySignature({
        orderId: order_id,
        statusCode: status_code,
        grossAmount: gross_amount,
        signatureKey: signature_key,
      });

      if (!isValidSignature) {
        throw new BadRequestException('Invalid Midtrans signature key');
      }
    }

    // Midtrans Dashboard "Test notification URL" mengirim order_id diawali "payment_notif_test_"
    if (String(order_id).startsWith('payment_notif_test_')) {
      return { received: true };
    }

    const cleanOrderNumber = order_id.split('-').slice(0, 3).join('-');
    let order = await this.prisma.orders.findUnique({
      where: { order_number: cleanOrderNumber },
    });

    if (!order && !Number.isNaN(Number(cleanOrderNumber))) {
      order = await this.prisma.orders.findUnique({
        where: { id: parseInt(cleanOrderNumber, 10) },
      });
    }

    if (!order) {
      order = await this.prisma.orders.findUnique({
        where: { order_number: String(order_id) },
      });
    }

    if (!order) {
      this.logger.warn(
        `Midtrans webhook notification received for unknown order: ${order_id} (${cleanOrderNumber})`,
      );
      return { received: true };
    }

    let mappedPaymentStatus: PrismaTxStatus = 'pending';
    let targetOrderStatus = order.status;
    const fraudStatus = payload?.fraud_status;

    if (
      transaction_status === 'settlement' ||
      (transaction_status === 'capture' &&
        (!fraudStatus || fraudStatus === 'accept'))
    ) {
      mappedPaymentStatus = 'settlement';
      targetOrderStatus = 'paid';
    } else if (transaction_status === 'expire') {
      mappedPaymentStatus = 'expire';
      targetOrderStatus = 'cancel';
    } else if (
      transaction_status === 'cancel' ||
      transaction_status === 'deny'
    ) {
      mappedPaymentStatus = 'cancel';
      targetOrderStatus = 'cancel';
    }

    const shouldBookShipment =
      targetOrderStatus === 'paid' && order.status !== 'paid';
    const shouldRestoreStock =
      targetOrderStatus === 'cancel' && order.status !== 'cancel';

    await this.prisma.$transaction(async (tx) => {
      const latestPayment = await tx.payments.findFirst({
        where: { order_id: order.id },
        orderBy: { created_at: 'desc' },
      });

      if (latestPayment) {
        await tx.payments.update({
          where: { id: latestPayment.id },
          data: { transaction_status: mappedPaymentStatus },
        });
      }

      if (shouldBookShipment) {
        await tx.orders.update({
          where: { id: order.id },
          data: { status: 'paid' },
        });
      } else if (shouldRestoreStock) {
        await this.orderService.restoreStockForOrder(tx, order.id);
        await tx.orders.update({
          where: { id: order.id },
          data: { status: 'cancel' },
        });
      }
    });

    if (shouldRestoreStock) {
      await this.orderService.invalidateProductCache();
    }

    // External API call berjalan setelah transaksi DB commit agar tidak menahan DB lock
    if (shouldBookShipment) {
      void this.bookShipmentAfterPayment(order.id);
    }

    return { received: true };
  }

  async getPaymentDetail(
    userId: number,
    orderId: number,
    userRole = 'customer',
  ) {
    const order = await this.prisma.orders.findUnique({
      where: { id: orderId },
    });

    if (!order || (order.user_id !== userId && userRole !== 'admin')) {
      throw new NotFoundException('Payment details not found');
    }

    const payment = await this.prisma.payments.findFirst({
      where: { order_id: orderId },
      orderBy: { created_at: 'desc' },
    });

    if (!payment) {
      throw new NotFoundException('Payment details not found');
    }

    let parsedExtra: Record<string, any> = {};
    if (payment.payment_url && payment.payment_url.startsWith('{')) {
      try {
        parsedExtra = JSON.parse(payment.payment_url);
      } catch {
        // Abaikan jika bukan JSON valid (misal redirect URL Snap)
      }
    }

    let currentPayment = payment;
    let currentOrderStatus = order.status;

    // Sinkronkan status langsung dari Midtrans jika masih pending (penting untuk local dev tanpa webhook)
    if (
      currentPayment.transaction_status === 'pending' &&
      this.midtrans.isConfigured()
    ) {
      const midtransOrderId =
        parsedExtra.transaction_order_id || order.order_number;
      const remoteStatus =
        await this.midtrans.getTransactionStatus(midtransOrderId);
      const remoteTxStatus = remoteStatus?.transaction_status;

      if (remoteTxStatus && remoteTxStatus !== 'pending') {
        await this.processNotification({
          order_id: remoteStatus?.order_id || midtransOrderId,
          transaction_status: remoteTxStatus,
          fraud_status: remoteStatus?.fraud_status,
        });

        const [refreshedOrder, refreshedPayment] = await Promise.all([
          this.prisma.orders.findUnique({ where: { id: orderId } }),
          this.prisma.payments.findUnique({ where: { id: payment.id } }),
        ]);
        if (refreshedOrder) currentOrderStatus = refreshedOrder.status;
        if (refreshedPayment) currentPayment = refreshedPayment;
      }
    }

    return {
      id: currentPayment.id,
      order_id: currentPayment.order_id,
      order_status: currentOrderStatus,
      payment_type: currentPayment.payment_type || 'bank_transfer',
      transaction_status: currentPayment.transaction_status || 'pending',
      payment_url: currentPayment.payment_url || '',
      transaction_order_id: parsedExtra.transaction_order_id,
      va_number: parsedExtra.va_number,
      bank: parsedExtra.bank,
      bill_key: parsedExtra.bill_key,
      biller_code: parsedExtra.biller_code,
      qr_code_url: parsedExtra.qr_code_url,
      expiry_time: parsedExtra.expiry_time,
      gross_amount: Number(order.total_amount),
      created_at: currentPayment.created_at || new Date(),
    };
  }

  private async bookShipmentAfterPayment(orderId: number): Promise<void> {
    try {
      const fullOrder = await this.prisma.orders.findUnique({
        where: { id: orderId },
        include: {
          addresses: true,
          order_items: { include: { products: true } },
        },
      });
      if (!fullOrder) return;

      const user = await this.prisma.users.findUnique({
        where: { id: fullOrder.user_id },
      });

      const shipment = await this.biteship.createOrder({
        orderNumber: fullOrder.order_number,
        recipientName:
          fullOrder.shipping_recipient_name || user?.name || 'Pelanggan',
        recipientPhone:
          fullOrder.shipping_phone ||
          fullOrder.addresses?.phone ||
          user?.phone ||
          '08123456789',
        destinationAddress: `${fullOrder.shipping_street_address || fullOrder.addresses?.street_address || ''}, ${fullOrder.shipping_city || fullOrder.addresses?.city || ''}`,
        destinationPostalCode:
          fullOrder.shipping_postal_code ||
          fullOrder.addresses?.postal_code ||
          '61116',
        courierCompany: 'jne',
        courierType: 'reg',
        items: fullOrder.order_items.map((it) => ({
          name: it.product_name || it.products?.name || 'Footwear',
          quantity: it.quantity,
          price: Number(it.price || 0),
        })),
      });

      if (shipment?.trackingNumber) {
        const existingShipping = await this.prisma.shippings.findFirst({
          where: { order_id: fullOrder.id },
        });

        if (existingShipping) {
          await this.prisma.shippings.update({
            where: { id: existingShipping.id },
            data: {
              courier_name: 'JNE Reguler',
              tracking_number: shipment.trackingNumber,
              shipping_status: 'pending',
            },
          });
        } else {
          await this.prisma.shippings.create({
            data: {
              order_id: fullOrder.id,
              courier_name: 'JNE Reguler',
              tracking_number: shipment.trackingNumber,
              shipping_status: 'pending',
            },
          });
        }
      }
    } catch (err) {
      this.logger.warn(`Post-payment Biteship booking warning: ${err}`);
    }
  }
}