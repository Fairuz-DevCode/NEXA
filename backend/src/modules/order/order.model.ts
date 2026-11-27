import prisma from "../../config/prisma.js";
import { status as PrismaOrderStatus } from "@prisma/client";
import { AppError } from "../../utils/appError.js";

export class OrderModel {
  static async createOrder(
    tx: any,
    {
      order_number,
      user_id,
      address_id,
      total_amount,
      shipping_cost,
      status = "pending",
      shipping_label,
      shipping_recipient_name,
      shipping_phone,
      shipping_street_address,
      shipping_district,
      shipping_city,
      shipping_province,
      shipping_postal_code,
      shipping_country,
      shipping_courier_notes,
      voucher_code,
      shipping_voucher_code,
      discount_amount,
      points_used,
      points_discount,
    }: {
      order_number: string;
      user_id: number;
      address_id: number;
      total_amount: number;
      shipping_cost: number;
      status?: string;
      shipping_label?: string | null;
      shipping_recipient_name?: string | null;
      shipping_phone?: string | null;
      shipping_street_address?: string | null;
      shipping_district?: string | null;
      shipping_city?: string | null;
      shipping_province?: string | null;
      shipping_postal_code?: string | null;
      shipping_country?: string | null;
      shipping_courier_notes?: string | null;
      voucher_code?: string | null;
      shipping_voucher_code?: string | null;
      discount_amount?: number;
      points_used?: number;
      points_discount?: number;
    }
  ): Promise<any> {
    const db = tx || prisma;
    return await db.orders.create({
      data: {
        order_number,
        user_id,
        address_id,
        total_amount,
        shipping_cost,
        status: (status as PrismaOrderStatus) || "pending",
        ...(shipping_label !== undefined && { shipping_label }),
        ...(shipping_recipient_name !== undefined && { shipping_recipient_name }),
        ...(shipping_phone !== undefined && { shipping_phone }),
        ...(shipping_street_address !== undefined && { shipping_street_address }),
        ...(shipping_district !== undefined && { shipping_district }),
        ...(shipping_city !== undefined && { shipping_city }),
        ...(shipping_province !== undefined && { shipping_province }),
        ...(shipping_postal_code !== undefined && { shipping_postal_code }),
        ...(shipping_country !== undefined && { shipping_country }),
        ...(shipping_courier_notes !== undefined && { shipping_courier_notes }),
        ...(voucher_code !== undefined && { voucher_code }),
        ...(shipping_voucher_code !== undefined && { shipping_voucher_code }),
        ...(discount_amount !== undefined && { discount_amount }),
        ...(points_used !== undefined && { points_used }),
        ...(points_discount !== undefined && { points_discount }),
      },
    });
  }

  static async createOrderItem(
    tx: any,
    { order_id, product_id, product_name, size, price, quantity }: {
      order_id: number;
      product_id: number;
      product_name: string;
      size: string;
      price: number;
      quantity: number;
    }
  ): Promise<any> {
    const db = tx || prisma;
    return await db.order_items.create({
      data: {
        order_id,
        product_id,
        product_name,
        size,
        price,
        quantity,
      },
    });
  }

  static async deductVariantStock(tx: any, variantId: number, quantity: number): Promise<any> {
    const db = tx || prisma;
    const result = await db.product_variants.updateMany({
      where: {
        id: Number(variantId),
        stock: { gte: quantity }, // Proteksi Race Condition: pastikan stok >= quantity saat lock diperoleh
      },
      data: {
        stock: { decrement: quantity },
      },
    });

    if (result.count === 0) {
      throw new AppError("Stock is insufficient or already depleted by another transaction", 400);
    }

    return result;
  }

  static async restoreStockForOrder(tx: any, orderId: number): Promise<void> {
    const db = tx || prisma;
    const items = await db.order_items.findMany({
      where: { order_id: Number(orderId) },
      select: { product_id: true, size: true, quantity: true },
    });

    await Promise.all(
      items.map((item: any) =>
        db.product_variants.updateMany({
          where: { product_id: item.product_id, size: item.size },
          data: { stock: { increment: item.quantity } },
        })
      )
    );
  }

  static async getUserOrders(
    tx: any,
    userId: number,
    options?: { page?: number; limit?: number; status?: string }
  ): Promise<{
    orders: any[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
    };
    counts: {
      ALL: number;
      PENDING: number;
      PROCESSING: number;
      SHIPPED: number;
      COMPLETED: number;
      CANCELLED: number;
    };
  }> {
    const db = tx || prisma;
    const { page, limit, status } = options || {};

    let statusFilter: any = undefined;
    if (status && status !== "ALL") {
      const upper = status.toUpperCase();
      if (upper === "PENDING") {
        statusFilter = "pending";
      } else if (upper === "PROCESSING" || upper === "PAID" || upper === "PACKING") {
        statusFilter = { in: ["paid", "packing"] };
      } else if (upper === "SHIPPED") {
        statusFilter = "shipped";
      } else if (upper === "COMPLETED" || upper === "DELIVERED") {
        statusFilter = "completed";
      } else if (upper === "CANCELLED" || upper === "CANCEL") {
        statusFilter = "cancel";
      }
    }

    const where: any = { user_id: Number(userId) };
    if (statusFilter) {
      where.status = statusFilter;
    }

    const isPaginated = page !== undefined || limit !== undefined || status !== undefined;
    const activePage = Math.max(1, Number(page) || 1);
    const activeLimit = Math.max(1, Number(limit) || 4);
    const skip = isPaginated ? (activePage - 1) * activeLimit : undefined;
    const take = isPaginated ? activeLimit : undefined;

    // Index-backed query: utilizes @@index([user_id, created_at(sort: Desc)])
    const [rawOrders, total, countRecords] = await Promise.all([
      db.orders.findMany({
        where,
        orderBy: { created_at: "desc" },
        ...(skip !== undefined ? { skip } : {}),
        ...(take !== undefined ? { take } : {}),
        include: {
          order_items: {
            include: {
              products: {
                select: {
                  id: true,
                  name: true,
                  img_url: true,
                },
              },
            },
          },
          shippings: true,
        },
      }),
      db.orders.count({ where }),
      db.orders.groupBy({
        by: ["status"],
        where: { user_id: Number(userId) },
        _count: { id: true },
      }),
    ]);

    let totalCount = 0;
    const statusCounts = {
      ALL: 0,
      PENDING: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };

    for (const record of countRecords) {
      const c = record._count.id;
      totalCount += c;
      const s = (record.status || "").toLowerCase();
      if (s === "pending") statusCounts.PENDING += c;
      else if (s === "paid" || s === "processing" || s === "packing") statusCounts.PROCESSING += c;
      else if (s === "shipped") statusCounts.SHIPPED += c;
      else if (s === "completed" || s === "delivered") statusCounts.COMPLETED += c;
      else if (s === "cancel" || s === "cancelled") statusCounts.CANCELLED += c;
    }
    statusCounts.ALL = totalCount;

    const totalPages = isPaginated ? Math.ceil(total / activeLimit) || 1 : 1;

    return {
      orders: rawOrders,
      pagination: {
        total,
        page: isPaginated ? activePage : 1,
        limit: isPaginated ? activeLimit : total,
        totalPages,
        hasMore: isPaginated ? activePage < totalPages : false,
      },
      counts: statusCounts,
    };
  }

  static async getOrderById(tx: any, orderId: number): Promise<any> {
    const db = tx || prisma;
    return await db.orders.findUnique({
      where: { id: Number(orderId) },
    });
  }

  static async getOrderByNumber(tx: any, orderNumber: string): Promise<any> {
    const db = tx || prisma;
    return await db.orders.findUnique({
      where: { order_number: orderNumber },
    });
  }

  static async getOrderItems(tx: any, orderId: number): Promise<any[]> {
    const db = tx || prisma;
    return await db.order_items.findMany({
      where: { order_id: Number(orderId) },
      orderBy: { id: "asc" },
      include: {
        products: {
          select: {
            id: true,
            name: true,
            img_url: true,
          },
        },
      },
    });
  }

  static async getOrderAddress(tx: any, addressId: number): Promise<any> {
    const db = tx || prisma;
    return await db.addresses.findUnique({
      where: { id: Number(addressId) },
      select: {
        label: true,
        recipient_name: true,
        phone: true,
        street_address: true,
        district: true,
        city: true,
        province: true,
        postal_code: true,
        country: true,
        courier_notes: true,
      },
    });
  }

  static async updateOrderStatus(tx: any, orderId: number, status: string): Promise<any> {
    const db = tx || prisma;
    return await db.orders.update({
      where: { id: Number(orderId) },
      data: { status: status as PrismaOrderStatus },
      select: {
        id: true,
        order_number: true,
        status: true,
      },
    });
  }

  static async getAllOrdersAdmin(
    tx: any,
    {
      page = 1,
      limit = 20,
      status,
      search,
    }: {
      page?: number;
      limit?: number;
      status?: string;
      search?: string;
    }
  ): Promise<{ orders: any[]; total: number; page: number; totalPages: number }> {
    const db = tx || prisma;
    const offset = (page - 1) * limit;
    const where: any = {};

    if (status && status !== "all" && status !== "Semua") {
      where.status = status.toLowerCase() as PrismaOrderStatus;
    }

    if (search && search.trim() !== "") {
      const term = search.trim();
      where.OR = [
        { order_number: { contains: term, mode: "insensitive" } },
        { addresses: { street_address: { contains: term, mode: "insensitive" } } },
        { shippings: { some: { tracking_number: { contains: term, mode: "insensitive" } } } },
      ];
    }

    const [orders, total] = await Promise.all([
      db.orders.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { created_at: "desc" },
        include: {
          addresses: true,
          shippings: { orderBy: { id: "desc" }, take: 1 },
          payments: { orderBy: { id: "desc" }, take: 1 },
          order_items: true,
        },
      }),
      db.orders.count({ where }),
    ]);

    // Optimasi N+1: Ambil semua data user sekaligus (Batch Query dengan IN clause)
    const userIds = Array.from(new Set(orders.map((o: any) => o.user_id)));
    const users =
      userIds.length > 0
        ? await db.users.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true, email: true, phone: true },
          })
        : [];
    const userMap = new Map<number, any>(users.map((u: any) => [u.id, u]));

    // Mapping sinkron di memori tanpa query database tambahan di dalam loop
    const mappedOrders = orders.map((o: any) => {
      const user = userMap.get(o.user_id);
      const latestShipping = o.shippings?.[0];
      const latestPayment = o.payments?.[0];

      return {
        id: o.id,
        order_number: o.order_number,
        user_id: o.user_id,
        address_id: o.address_id,
        total_amount: o.total_amount,
        shipping_cost: o.shipping_cost,
        voucher_code: o.voucher_code || null,
        shipping_voucher_code: o.shipping_voucher_code || null,
        discount_amount: Number(o.discount_amount || 0),
        points_used: Number(o.points_used || 0),
        points_discount: Number(o.points_discount || 0),
        status: o.status,
        created_at: o.created_at,
        customer_name: o.shipping_recipient_name || user?.name || "Pelanggan",
        customer_email: user?.email || "",
        customer_phone: o.shipping_phone || user?.phone || "",
        address_label: o.shipping_label || o.addresses?.label,
        street_address: o.shipping_street_address || o.addresses?.street_address,
        district: o.shipping_district || o.addresses?.district,
        city: o.shipping_city || o.addresses?.city,
        province: o.shipping_province || o.addresses?.province,
        postal_code: o.shipping_postal_code || o.addresses?.postal_code,
        country: o.shipping_country || o.addresses?.country,
        courier_notes: o.shipping_courier_notes || o.addresses?.courier_notes,
        courier_name: latestShipping?.courier_name || null,
        tracking_number: latestShipping?.tracking_number || null,
        shipping_status: latestShipping?.shipping_status || null,
        shipped_at: latestShipping?.shipped_at || null,
        payment_type: latestPayment?.payment_type || null,
        transaction_status: latestPayment?.transaction_status || null,
        payment_url: latestPayment?.payment_url || null,
        items: o.order_items.map((oi: any) => ({
          id: oi.id,
          product_id: oi.product_id,
          product_name: oi.product_name,
          size: oi.size,
          price: oi.price,
          quantity: oi.quantity,
        })),
      };
    });

    return {
      orders: mappedOrders,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }
}
