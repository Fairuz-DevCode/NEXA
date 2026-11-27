import prisma from "../../config/prisma.js";
import redis from "../../config/redis.js";
import { deleteKeysByPattern } from "../../middleware/cacheMiddleware.js";
import { OrderModel } from "./order.model.js";
import { CartModel } from "../cart/cart.model.js";
import { ShippingModel } from "../shipping/shipping.model.js";
import { CreateOrderDTO, OrderResponse } from "./order.types.js";
import { AppError } from "../../utils/appError.js";
import { executeWithRetry } from "../../utils/transactionRetry.js";
import { PromoHelper } from "./promo.helper.js";

const generateOrderNumber = (): string => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${dateStr}-${randomStr}`;
};

export class OrderServices {
  static async createOrder(
    userId: number,
    { address_id, shipping_cost, voucher_code, shipping_voucher_code, use_points }: CreateOrderDTO
  ): Promise<OrderResponse> {
    const [address, user] = await Promise.all([
      OrderModel.getOrderAddress(null, address_id),
      prisma.users.findUnique({ where: { id: userId }, select: { name: true, phone: true } }),
    ]);
    if (!address) {
      throw new AppError("Address not found", 404);
    }

    const cart = await CartModel.getCartByUserId(null, userId);
    if (!cart) {
      throw new AppError("Cart is empty or stock is insufficient", 400);
    }

    const cartItems = await CartModel.getCartDetails(null, cart.id);
    if (!cartItems || cartItems.length === 0) {
      throw new AppError("Cart is empty or stock is insufficient", 400);
    }

    // Transaksi checkout dilindungi oleh executeWithRetry untuk meredam Deadlock Storm
    const result = await executeWithRetry(prisma, async (tx) => {
      // Sort variant items to prevent deadlocks when multiple transactions lock rows concurrently
      const sortedCartItems = [...cartItems].sort(
        (a, b) => a.product_variant_id - b.product_variant_id
      );

      // Optimasi N+1: Ambil semua data varian sekaligus dalam 1 query batch (WHERE id IN (...))
      const variantIds = sortedCartItems.map((item) => item.product_variant_id);
      const variants = await tx.product_variants.findMany({
        where: {
          id: { in: variantIds },
          deleted_at: null,
        },
        select: { id: true, product_id: true, size: true, stock: true },
      });
      const variantMap = new Map<number, any>(variants.map((v: any) => [v.id, v]));

      for (const item of sortedCartItems) {
        const variant: any = variantMap.get(item.product_variant_id);
        if (!variant || variant.stock < item.quantity) {
          throw new AppError("Cart is empty or stock is insufficient", 400);
        }
      }

      const itemsTotal = cartItems.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
      );

      // Kalkulasi & Validasi Promo Stacking (Shopee-Style: Diskon Produk + Diskon Ongkir + Poin Member)
      const promoBreakdown = await PromoHelper.calculatePromo({
        userId,
        subtotal: itemsTotal,
        shippingCost: Number(shipping_cost),
        productVoucherCode: voucher_code,
        shippingVoucherCode: shipping_voucher_code,
        usePoints: use_points,
      });

      const orderNumber = generateOrderNumber();

      const newOrder = await OrderModel.createOrder(tx, {
        order_number: orderNumber,
        user_id: userId,
        address_id,
        total_amount: promoBreakdown.finalTotalAmount,
        shipping_cost: Number(shipping_cost),
        status: "pending",
        shipping_label: address.label,
        shipping_recipient_name: address.recipient_name || user?.name || null,
        shipping_phone: address.phone || user?.phone || null,
        shipping_street_address: address.street_address,
        shipping_district: address.district || null,
        shipping_city: address.city,
        shipping_province: address.province || null,
        shipping_postal_code: address.postal_code,
        shipping_country: address.country,
        shipping_courier_notes: address.courier_notes || null,
        voucher_code: promoBreakdown.productVoucher?.code || null,
        shipping_voucher_code: promoBreakdown.shippingVoucher?.code || null,
        discount_amount:
          (promoBreakdown.productVoucher?.discountAmount || 0) +
          (promoBreakdown.shippingVoucher?.discountAmount || 0),
        points_used: promoBreakdown.pointsUsed,
        points_discount: promoBreakdown.pointsDiscount,
      });

      // Potong saldo loyalty points jika digunakan
      if (promoBreakdown.pointsUsed > 0) {
        const u = await tx.users.findUnique({
          where: { id: userId },
          select: { loyalty_points: true },
        });
        const currentBalance = u?.loyalty_points || 0;
        await tx.users.update({
          where: { id: userId },
          data: {
            loyalty_points: Math.max(0, currentBalance - promoBreakdown.pointsUsed),
          },
        });
      }

      // Catat pemakaian voucher 1x per user di tabel user_vouchers
      if (promoBreakdown.productVoucher?.code) {
        const pvRows = (await tx.$queryRawUnsafe(
          `SELECT id FROM vouchers WHERE UPPER(code) = UPPER($1) LIMIT 1`,
          promoBreakdown.productVoucher.code
        )) as any[];
        if (pvRows && pvRows[0]) {
          await tx.$executeRawUnsafe(
            `INSERT INTO user_vouchers (user_id, voucher_id, is_used, used_at, order_id)
             VALUES ($1, $2, true, NOW(), $3)
             ON CONFLICT (user_id, voucher_id)
             DO UPDATE SET is_used = true, used_at = NOW(), order_id = $3`,
            userId,
            pvRows[0].id,
            newOrder.id
          );
        }
      }

      if (promoBreakdown.shippingVoucher?.code) {
        const svRows = (await tx.$queryRawUnsafe(
          `SELECT id FROM vouchers WHERE UPPER(code) = UPPER($1) LIMIT 1`,
          promoBreakdown.shippingVoucher.code
        )) as any[];
        if (svRows && svRows[0]) {
          await tx.$executeRawUnsafe(
            `INSERT INTO user_vouchers (user_id, voucher_id, is_used, used_at, order_id)
             VALUES ($1, $2, true, NOW(), $3)
             ON CONFLICT (user_id, voucher_id)
             DO UPDATE SET is_used = true, used_at = NOW(), order_id = $3`,
            userId,
            svRows[0].id,
            newOrder.id
          );
        }
      }

      const orderItems: any[] = [];
      for (const item of cartItems) {
        const createdOrderItem = await OrderModel.createOrderItem(tx, {
          order_id: newOrder.id,
          product_id: item.product_id,
          product_name: item.product_name,
          size: item.size,
          price: Number(item.price),
          quantity: item.quantity,
        });

        await OrderModel.deductVariantStock(tx, item.product_variant_id, item.quantity);

        orderItems.push({
          id: createdOrderItem.id,
          product_id: createdOrderItem.product_id,
          product_name: createdOrderItem.product_name,
          size: createdOrderItem.size,
          price: Number(createdOrderItem.price),
          quantity: createdOrderItem.quantity,
        });
      }

      await ShippingModel.createShipping(tx, {
        order_id: newOrder.id,
        shipping_status: "pending",
      });

      await CartModel.clearCartItems(tx, cart.id);

      return {
        id: newOrder.id,
        order_number: newOrder.order_number,
        user_id: newOrder.user_id,
        address_id: newOrder.address_id,
        total_amount: Number(newOrder.total_amount),
        shipping_cost: Number(newOrder.shipping_cost),
        voucher_code: newOrder.voucher_code,
        shipping_voucher_code: newOrder.shipping_voucher_code,
        discount_amount: Number(newOrder.discount_amount || 0),
        points_used: Number(newOrder.points_used || 0),
        points_discount: Number(newOrder.points_discount || 0),
        status: newOrder.status,
        created_at: newOrder.created_at,
        items: orderItems,
      };
    });

    // Invalidate cache setelah transaksi berhasil
    redis.del(`cart:user:${userId}`).catch((err: any) => {
      console.warn("Failed to invalidate cart cache after checkout:", err);
    });
    deleteKeysByPattern("products:*");

    return result;
  }

  static async validatePromo(
    userId: number,
    params: {
      product_voucher_code?: string | null;
      shipping_voucher_code?: string | null;
      shipping_cost?: number;
      use_points?: boolean;
    }
  ): Promise<any> {
    const cart = await CartModel.getCartByUserId(null, userId);
    let subtotal = 0;
    if (cart) {
      const cartItems = await CartModel.getCartDetails(null, cart.id);
      if (cartItems && cartItems.length > 0) {
        subtotal = cartItems.reduce(
          (sum, item) => sum + Number(item.price) * item.quantity,
          0
        );
      }
    }

    const breakdown = await PromoHelper.calculatePromo({
      userId,
      subtotal,
      shippingCost: Number(params.shipping_cost || 0),
      productVoucherCode: params.product_voucher_code,
      shippingVoucherCode: params.shipping_voucher_code,
      usePoints: params.use_points,
    });

    return {
      subtotal,
      ...breakdown,
    };
  }

  static async getUserOrders(
    userId: number,
    options?: { page?: number; limit?: number; status?: string }
  ): Promise<{
    orders: any[];
    pagination: any;
    counts: any;
  }> {
    const result = await OrderModel.getUserOrders(null, userId, options);
    const mappedOrders = result.orders.map((o) => ({
      id: o.id,
      order_number: o.order_number,
      total_amount: Number(o.total_amount),
      shipping_cost: Number(o.shipping_cost || 0),
      voucher_code: o.voucher_code,
      shipping_voucher_code: o.shipping_voucher_code,
      discount_amount: Number(o.discount_amount || 0),
      points_used: Number(o.points_used || 0),
      points_discount: Number(o.points_discount || 0),
      status: o.status,
      created_at: o.created_at,
      items: (o.order_items || []).map((it: any) => ({
        id: it.id,
        product_id: it.product_id,
        product_name: it.product_name || it.products?.name,
        size: it.size,
        price: Number(it.price),
        quantity: it.quantity,
        img_url: it.products?.img_url,
      })),
      shipping: o.shippings?.[0] || null,
    }));

    return {
      orders: mappedOrders,
      pagination: result.pagination,
      counts: result.counts,
    };
  }

  static async getOrderDetail(userId: number, orderId: number, userRole = "customer"): Promise<any> {
    const order = await OrderModel.getOrderById(null, orderId);
    if (!order || (order.user_id !== userId && userRole !== "admin")) {
      throw new AppError("Order not found", 404);
    }

    const snapshotAddress = order.shipping_street_address
      ? {
          label: order.shipping_label,
          recipient_name: order.shipping_recipient_name,
          phone: order.shipping_phone,
          street_address: order.shipping_street_address,
          district: order.shipping_district,
          city: order.shipping_city,
          province: order.shipping_province,
          postal_code: order.shipping_postal_code,
          country: order.shipping_country,
          courier_notes: order.shipping_courier_notes,
        }
      : await OrderModel.getOrderAddress(null, order.address_id);
    const items = await OrderModel.getOrderItems(null, order.id);
    const shipping = await prisma.shippings.findFirst({
      where: { order_id: Number(order.id) },
    });

    return {
      id: order.id,
      order_number: order.order_number,
      total_amount: Number(order.total_amount),
      shipping_cost: Number(order.shipping_cost),
      voucher_code: order.voucher_code,
      shipping_voucher_code: order.shipping_voucher_code,
      discount_amount: Number(order.discount_amount || 0),
      points_used: Number(order.points_used || 0),
      points_discount: Number(order.points_discount || 0),
      status: order.status,
      created_at: order.created_at,
      shipping: shipping
        ? {
            courier: shipping.courier_name,
            tracking_number: shipping.tracking_number,
            status: shipping.shipping_status,
            shipped_at: shipping.shipped_at,
          }
        : null,
      address: snapshotAddress
        ? {
            label: snapshotAddress.label,
            recipient_name: snapshotAddress.recipient_name,
            phone: snapshotAddress.phone,
            street_address: snapshotAddress.street_address,
            district: snapshotAddress.district,
            city: snapshotAddress.city,
            province: snapshotAddress.province,
            postal_code: snapshotAddress.postal_code,
            country: snapshotAddress.country,
            courier_notes: snapshotAddress.courier_notes,
          }
        : null,
      items: items.map((item) => ({
        id: item.id,
        product_id: item.product_id,
        product_name: item.product_name || item.products?.name,
        size: item.size,
        price: Number(item.price),
        quantity: item.quantity,
        img_url: item.products?.img_url,
      })),
    };
  }

  static async cancelOrder(userId: number, orderId: number): Promise<any> {
    const order = await OrderModel.getOrderById(null, orderId);
    if (!order || order.user_id !== userId) {
      throw new AppError("Order not found", 404);
    }

    if (order.status === "shipped" || order.status === "completed") {
      throw new AppError("Cannot cancel order that has already been shipped or completed", 400);
    }

    if (order.status === "cancel") {
      return {
        id: order.id,
        order_number: order.order_number,
        status: "cancel",
      };
    }

    const updated = await prisma.$transaction(async (tx) => {
      await OrderModel.restoreStockForOrder(tx, order.id);

      // Auto-refund loyalty points jika order menggunakan poin
      if (order.points_used && order.points_used > 0) {
        await tx.users.update({
          where: { id: order.user_id },
          data: {
            loyalty_points: {
              increment: order.points_used,
            },
          },
        });
      }

      // Auto-restore voucher agar bisa dipakai lagi jika pesanan dibatalkan
      await tx.$executeRawUnsafe(
        `UPDATE user_vouchers
         SET is_used = false, used_at = NULL, order_id = NULL
         WHERE order_id = $1`,
        order.id
      ).catch(() => {});

      return await OrderModel.updateOrderStatus(tx, order.id, "cancel");
    });

    // Invalidate cache produk setelah stok dikembalikan
    deleteKeysByPattern("products:*");

    return {
      id: updated.id,
      order_number: updated.order_number,
      status: updated.status,
    };
  }

  static async getAllOrdersForAdmin(query: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<any> {
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 20;
    return await OrderModel.getAllOrdersAdmin(null, {
      page,
      limit,
      status: query.status,
      search: query.search,
    });
  }

  static async updateOrderStatusByAdmin(orderId: number, status: string): Promise<any> {
    const validStatuses = ["pending", "paid", "packing", "shipped", "completed", "cancel"];
    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(", ")}`, 400);
    }

    const order = await OrderModel.getOrderById(null, orderId);
    if (!order) {
      throw new AppError("Order not found", 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Jika dibatalkan dan status sebelumnya bukan cancel: kembalikan stok & refund loyalty points & restore voucher
      if (status === "cancel" && order.status !== "cancel") {
        await OrderModel.restoreStockForOrder(tx, orderId);
        if (order.points_used && order.points_used > 0) {
          await tx.users.update({
            where: { id: order.user_id },
            data: {
              loyalty_points: {
                increment: order.points_used,
              },
            },
          });
        }
        await tx.$executeRawUnsafe(
          `UPDATE user_vouchers
           SET is_used = false, used_at = NULL, order_id = NULL
           WHERE order_id = $1`,
          orderId
        ).catch(() => {});
      }

      // Jika diselesaikan dan status sebelumnya bukan completed: beri reward loyalty points (5% dari total belanja, 1 Pts = Rp 100)
      if (status === "completed" && order.status !== "completed") {
        const earnedPoints = Math.floor((Number(order.total_amount) * 0.05) / 100);
        if (earnedPoints > 0) {
          await tx.users.update({
            where: { id: order.user_id },
            data: {
              loyalty_points: {
                increment: earnedPoints,
              },
            },
          });
        }
      }

      return await OrderModel.updateOrderStatus(tx, orderId, status);
    });

    if (status === "cancel" && order.status !== "cancel") {
      deleteKeysByPattern("products:*");
    }

    return updated;
  }
}
