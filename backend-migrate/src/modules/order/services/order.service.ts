import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { RedisService } from '../../../core/redis/redis.service';
import { executeWithRetry } from '../../../common/utils/transaction-retry';
import { PromoHelper } from '../helpers/promo.helper';
import {
  CreateOrderDto,
  UserOrderQueryDto,
  ValidatePromoDto,
} from '../dto';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private generateOrderNumber(): string {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomStr = Math.floor(1000 + Math.random() * 9000);
    return `ORD-${dateStr}-${randomStr}`;
  }

  async createOrder(userId: number, payload: CreateOrderDto) {
    const {
      address_id,
      shipping_cost,
      voucher_code,
      shipping_voucher_code,
      use_points,
    } = payload;

    const [address, user] = await Promise.all([
      this.prisma.addresses.findUnique({
        where: { id: address_id },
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
      }),
      this.prisma.users.findUnique({
        where: { id: userId },
        select: { name: true, phone: true },
      }),
    ]);

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    const cart = await this.prisma.carts.findUnique({
      where: { user_id: userId },
      select: { id: true },
    });

    if (!cart) {
      throw new BadRequestException('Cart is empty or stock is insufficient');
    }

    const rawCartItems = await this.prisma.cart_items.findMany({
      where: { cart_id: cart.id },
      orderBy: { id: 'asc' },
      include: {
        products: {
          select: { name: true, img_url: true, price: true },
        },
        product_variants: {
          select: { size: true },
        },
      },
    });

    if (!rawCartItems || rawCartItems.length === 0) {
      throw new BadRequestException('Cart is empty or stock is insufficient');
    }

    const cartItems = rawCartItems.map((ci) => ({
      id: ci.id,
      product_id: ci.product_id,
      product_name: ci.products?.name ?? '',
      product_variant_id: ci.product_variant_id,
      size: ci.product_variants?.size ?? '',
      price: Number(ci.products?.price ?? 0),
      quantity: ci.quantity,
    }));

    // Transaksi checkout dilindungi oleh executeWithRetry untuk meredam Deadlock Storm
    const result = await executeWithRetry(this.prisma, async (tx) => {
      const sortedCartItems = [...cartItems].sort(
        (a, b) => a.product_variant_id - b.product_variant_id,
      );

      const variantIds = sortedCartItems.map((item) => item.product_variant_id);
      const variants = await tx.product_variants.findMany({
        where: {
          id: { in: variantIds },
          deleted_at: null,
        },
        select: { id: true, product_id: true, size: true, stock: true },
      });
      const variantMap = new Map(variants.map((v) => [v.id, v]));

      for (const item of sortedCartItems) {
        const variant = variantMap.get(item.product_variant_id);
        if (!variant || variant.stock < item.quantity) {
          throw new BadRequestException('Cart is empty or stock is insufficient');
        }
      }

      const itemsTotal = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      const promoBreakdown = await PromoHelper.calculatePromo({
        userId,
        subtotal: itemsTotal,
        shippingCost: Number(shipping_cost),
        productVoucherCode: voucher_code,
        shippingVoucherCode: shipping_voucher_code,
        usePoints: use_points,
      });

      const orderNumber = this.generateOrderNumber();

      const newOrder = await tx.orders.create({
        data: {
          order_number: orderNumber,
          user_id: userId,
          address_id,
          total_amount: promoBreakdown.finalTotalAmount,
          shipping_cost: Number(shipping_cost),
          status: 'pending',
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
        },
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
            loyalty_points: Math.max(
              0,
              currentBalance - promoBreakdown.pointsUsed,
            ),
          },
        });
      }

      // Catat pemakaian voucher 1x per user di tabel user_vouchers
      await this.markVoucherAsUsed(
        tx,
        userId,
        newOrder.id,
        promoBreakdown.productVoucher?.code,
      );
      await this.markVoucherAsUsed(
        tx,
        userId,
        newOrder.id,
        promoBreakdown.shippingVoucher?.code,
      );

      const orderItems: Array<{
        id: number;
        product_id: number;
        product_name: string;
        size: string;
        price: number;
        quantity: number;
      }> = [];

      for (const item of cartItems) {
        const createdOrderItem = await tx.order_items.create({
          data: {
            order_id: newOrder.id,
            product_id: item.product_id,
            product_name: item.product_name,
            size: item.size,
            price: item.price,
            quantity: item.quantity,
          },
        });

        const deducted = await tx.product_variants.updateMany({
          where: {
            id: item.product_variant_id,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (deducted.count === 0) {
          throw new BadRequestException(
            'Stock is insufficient or already depleted by another transaction',
          );
        }

        orderItems.push({
          id: createdOrderItem.id,
          product_id: createdOrderItem.product_id,
          product_name: createdOrderItem.product_name,
          size: createdOrderItem.size,
          price: Number(createdOrderItem.price),
          quantity: createdOrderItem.quantity,
        });
      }

      await tx.shippings.create({
        data: {
          order_id: newOrder.id,
          courier_name: 'Standard',
          shipping_status: 'pending',
        },
      });

      await tx.cart_items.deleteMany({
        where: { cart_id: cart.id },
      });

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

    this.redis.del(`cart:user:${userId}`).catch((err: unknown) => {
      this.logger.warn(`Failed to invalidate cart cache after checkout: ${err}`);
    });
    await this.invalidateProductCache();

    return result;
  }

  async validatePromo(userId: number, params: ValidatePromoDto) {
    const cart = await this.prisma.carts.findUnique({
      where: { user_id: userId },
      select: { id: true },
    });

    let subtotal = 0;
    if (cart) {
      const cartItems = await this.prisma.cart_items.findMany({
        where: { cart_id: cart.id },
        include: { products: { select: { price: true } } },
      });

      subtotal = cartItems.reduce(
        (sum, item) => sum + Number(item.products?.price ?? 0) * item.quantity,
        0,
      );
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

  async getUserOrders(userId: number, options?: UserOrderQueryDto) {
    const { page, limit, status } = options || {};

    let statusFilter: Prisma.ordersWhereInput['status'] = undefined;
    if (status && status !== 'ALL') {
      const upper = status.toUpperCase();
      if (upper === 'PENDING') {
        statusFilter = 'pending';
      } else if (
        upper === 'PROCESSING' ||
        upper === 'PAID' ||
        upper === 'PACKING'
      ) {
        statusFilter = { in: ['paid', 'packing'] };
      } else if (upper === 'SHIPPED') {
        statusFilter = 'shipped';
      } else if (upper === 'COMPLETED' || upper === 'DELIVERED') {
        statusFilter = 'completed';
      } else if (upper === 'CANCELLED' || upper === 'CANCEL') {
        statusFilter = 'cancel';
      }
    }

    const where: Prisma.ordersWhereInput = { user_id: userId };
    if (statusFilter) {
      where.status = statusFilter;
    }

    const isPaginated =
      page !== undefined || limit !== undefined || status !== undefined;
    const activePage = Math.max(1, Number(page) || 1);
    const activeLimit = Math.max(1, Number(limit) || 4);
    const skip = isPaginated ? (activePage - 1) * activeLimit : undefined;
    const take = isPaginated ? activeLimit : undefined;

    const [rawOrders, total, countRecords] = await Promise.all([
      this.prisma.orders.findMany({
        where,
        orderBy: { created_at: 'desc' },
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
      this.prisma.orders.count({ where }),
      this.prisma.orders.groupBy({
        by: ['status'],
        where: { user_id: userId },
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
      const s = (record.status || '').toLowerCase();
      if (s === 'pending') statusCounts.PENDING += c;
      else if (s === 'paid' || s === 'processing' || s === 'packing')
        statusCounts.PROCESSING += c;
      else if (s === 'shipped') statusCounts.SHIPPED += c;
      else if (s === 'completed' || s === 'delivered')
        statusCounts.COMPLETED += c;
      else if (s === 'cancel' || s === 'cancelled')
        statusCounts.CANCELLED += c;
    }
    statusCounts.ALL = totalCount;

    const totalPages = isPaginated ? Math.ceil(total / activeLimit) || 1 : 1;

    const mappedOrders = rawOrders.map((o) => ({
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
      items: (o.order_items || []).map((it) => ({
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

  async getOrderDetail(userId: number, orderId: number, userRole = 'customer') {
    const order = await this.prisma.orders.findUnique({
      where: { id: orderId },
    });

    if (!order || (order.user_id !== userId && userRole !== 'admin')) {
      throw new NotFoundException('Order not found');
    }

    const [snapshotAddress, items, shipping] = await Promise.all([
      order.shipping_street_address
        ? Promise.resolve({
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
          })
        : this.prisma.addresses.findUnique({
            where: { id: order.address_id },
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
          }),
      this.prisma.order_items.findMany({
        where: { order_id: order.id },
        orderBy: { id: 'asc' },
        include: {
          products: {
            select: {
              id: true,
              name: true,
              img_url: true,
            },
          },
        },
      }),
      this.prisma.shippings.findFirst({
        where: { order_id: order.id },
      }),
    ]);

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

  async cancelOrder(userId: number, orderId: number) {
    const order = await this.prisma.orders.findUnique({
      where: { id: orderId },
    });

    if (!order || order.user_id !== userId) {
      throw new NotFoundException('Order not found');
    }

    if (order.status === 'shipped' || order.status === 'completed') {
      throw new BadRequestException(
        'Cannot cancel order that has already been shipped or completed',
      );
    }

    if (order.status === 'cancel') {
      return {
        id: order.id,
        order_number: order.order_number,
        status: 'cancel',
      };
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await this.restoreStockForOrder(tx, order.id);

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

      await tx
        .$executeRawUnsafe(
          `UPDATE user_vouchers
           SET is_used = false, used_at = NULL, order_id = NULL
           WHERE order_id = $1`,
          order.id,
        )
        .catch(() => {});

      return tx.orders.update({
        where: { id: order.id },
        data: { status: 'cancel' },
        select: {
          id: true,
          order_number: true,
          status: true,
        },
      });
    });

    await this.invalidateProductCache();

    return updated;
  }

  // ============================================================================
  // SHARED TRANSACTION HELPERS (DIPAKAI JUGA OLEH OrderAdminService)
  // ============================================================================

  async restoreStockForOrder(
    tx: Prisma.TransactionClient,
    orderId: number,
  ): Promise<void> {
    const items = await tx.order_items.findMany({
      where: { order_id: orderId },
      select: { product_id: true, size: true, quantity: true },
    });

    await Promise.all(
      items.map((item) =>
        tx.product_variants.updateMany({
          where: { product_id: item.product_id, size: item.size },
          data: { stock: { increment: item.quantity } },
        }),
      ),
    );
  }

  async invalidateProductCache(): Promise<void> {
    try {
      const keys = await this.redis.keys('products:*');
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (err) {
      this.logger.warn(`Failed to invalidate product cache: ${err}`);
    }
  }

  private async markVoucherAsUsed(
    tx: Prisma.TransactionClient,
    userId: number,
    orderId: number,
    voucherCode?: string | null,
  ): Promise<void> {
    if (!voucherCode) return;

    const rows = (await tx.$queryRawUnsafe(
      `SELECT id FROM vouchers WHERE UPPER(code) = UPPER($1) LIMIT 1`,
      voucherCode,
    )) as Array<{ id: number }>;

    if (rows && rows[0]) {
      await tx.$executeRawUnsafe(
        `INSERT INTO user_vouchers (user_id, voucher_id, is_used, used_at, order_id)
         VALUES ($1, $2, true, NOW(), $3)
         ON CONFLICT (user_id, voucher_id)
         DO UPDATE SET is_used = true, used_at = NOW(), order_id = $3`,
        userId,
        rows[0].id,
        orderId,
      );
    }
  }
}