import { describe, it, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { PaymentServices } from "../../../src/modules/payment/payment.service.js";
import { PaymentModel } from "../../../src/modules/payment/payment.model.js";
import { OrderModel } from "../../../src/modules/order/order.model.js";
import { BiteshipService } from "../../../src/modules/shipping/biteship.service.js";
import prisma from "../../../src/config/prisma.js";
import env from "../../../src/config/env.js";

const origTx = prisma.$transaction;
const origOrdersFindUnique = prisma.orders.findUnique;
const origUsersFindUnique = prisma.users.findUnique;

describe("Functional Unit Test: Production Midtrans Webhook Handling", () => {
  afterEach(() => {
    mock.restoreAll();
    (prisma as any).$transaction = origTx;
    (prisma.orders as any).findUnique = origOrdersFindUnique;
    (prisma.users as any).findUnique = origUsersFindUnique;
  });

  it("1. processNotification menolak webhook jika signature_key tidak ada atau tidak valid", async () => {
    await assert.rejects(
      () =>
        PaymentServices.processNotification({
          order_id: "ORD-20261125-3126",
          transaction_status: "settlement",
          status_code: "200",
          gross_amount: "2607000.00",
        }),
      (err: any) => err.statusCode === 400
    );

    await assert.rejects(
      () =>
        PaymentServices.processNotification({
          order_id: "ORD-20261125-3126",
          transaction_status: "settlement",
          status_code: "200",
          gross_amount: "2607000.00",
          signature_key: "invalid-signature",
        }),
      (err: any) => err.statusCode === 400
    );
  });

  it("2. processNotification memverifikasi SHA-512 signature dan melunaskan order di luar timeout Biteship", async () => {
    let dbOrderStatus = "pending";
    let dbTxStatus = "pending";
    const orderId = "ORD-20261125-3126";
    const statusCode = "200";
    const grossAmount = "2607000.00";
    const serverKey = env.MIDTRANS_SERVER_KEY || "";
    const signatureKey = crypto
      .createHash("sha512")
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest("hex");

    mock.method(OrderModel, "getOrderByNumber", async () => ({
      id: 10,
      order_number: orderId,
      user_id: 2,
      address_id: 1,
      total_amount: 2607000,
      status: dbOrderStatus,
    }));

    let inTx = false;
    let biteshipSawActiveTx = false;

    (prisma as any).$transaction = async (cb: any) => {
      inTx = true;
      try {
        return await cb({});
      } finally {
        inTx = false;
      }
    };

    mock.method(PaymentModel, "updatePaymentStatus", async (_tx: any, _orderId: number, status: string) => {
      assert.strictEqual(inTx, true);
      dbTxStatus = status;
    });

    mock.method(OrderModel, "updateOrderStatus", async (_tx: any, _orderId: number, status: string) => {
      assert.strictEqual(inTx, true);
      dbOrderStatus = status;
    });

    (prisma.orders as any).findUnique = async () => ({
      id: 10,
      order_number: orderId,
      user_id: 2,
      addresses: { phone: "08123456789", street_address: "Jl. Test", city: "Jakarta", postal_code: "10110" },
      order_items: [{ product_name: "Sneakers", quantity: 1, price: 2607000 }],
    });

    (prisma.users as any).findUnique = async () => ({ id: 2, name: "Tester", phone: "08123456789" });

    mock.method(BiteshipService, "createOrder", async () => {
      biteshipSawActiveTx = inTx;
      throw new Error("Simulated Biteship timeout");
    });

    await PaymentServices.processNotification({
      order_id: orderId,
      transaction_status: "settlement",
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    assert.strictEqual(dbTxStatus, "settlement");
    assert.strictEqual(dbOrderStatus, "paid");
    assert.strictEqual(biteshipSawActiveTx, false);
  });

  it("3. processNotification mengizinkan Test Notification URL dari Midtrans Dashboard jika signature valid", async () => {
    const orderId = "payment_notif_test_G123456_abc";
    const statusCode = "200";
    const grossAmount = "10000.00";
    const serverKey = env.MIDTRANS_SERVER_KEY || "";
    const signatureKey = crypto
      .createHash("sha512")
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest("hex");

    let orderQueried = false;
    mock.method(OrderModel, "getOrderByNumber", async () => {
      orderQueried = true;
      return null;
    });

    await PaymentServices.processNotification({
      order_id: orderId,
      transaction_status: "settlement",
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
    });

    assert.strictEqual(orderQueried, false);
  });
});
