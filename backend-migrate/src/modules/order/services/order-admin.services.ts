import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, status as PrismaOrderStatus } from '@prisma/client';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { AdminOrderQueryDto, UpdateOrderStatusDto } from '../dto';
import { OrderService } from './order.service';

@Injectable()
export class OrderAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly orderService: OrderService,
  ) {}

  async getAllOrders(query: AdminOrderQueryDto) {
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 20;
    const offset = (page - 1) * limit;

    const where: Prisma.ordersWhereInput = {};

    if (query.status && query.status !== 'all' && query.status !== 'Semua') {
      where.status = query.status.toLowerCase() as PrismaOrderStatus;
    }

    if (query.search && query.search.trim() !== '') {
      const term = query.search.trim();
      where.OR = [
        { order_number: { contains: term, mode: 'insensitive' } },
        { addresses: { street_address: { contains: term, mode: 'insensitive' } } },
        {
          shippings: {
            some: { tracking_number: { contains: term, mode: 'insensitive' } },
          },
        },
      ];
    }

    const [orders, total] = await Promise.all([
      this.prisma.orders.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { created_at: 'desc' },
        include: {
          addresses: true,
          shippings: { orderBy: { id: 'desc' }, take: 1 },
          payments: { orderBy: { id: 'desc' }, take: 1 },
          order_items: true,
        },
      }),
      this.prisma.orders.count({ where }),
    ]);

    // Optimasi N+1: Ambil semua data user sekaligus (Batch Query dengan IN clause)
    const userIds = Array.from(new Set(orders.map((o) => o.user_id)));
    const users =
      userIds.length > 0
        ? await this.prisma.users.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true, email: true, phone: true },
          })
        : [];
    const userMap = new Map(users.map((u) => [u.id, u]));

    const mappedOrders = orders.map((o) => {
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
        customer_name: o.shipping_recipient_name || user?.name || 'Pelanggan',
        customer_email: user?.email || '',
        customer_phone: o.shipping_phone || user?.phone || '',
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
        items: o.order_items.map((oi) => ({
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

  async updateOrderStatus(orderId: number, payload: UpdateOrderStatusDto) {
    const { status } = payload;

    const order = await this.prisma.orders.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      // Jika dibatalkan dan status sebelumnya bukan cancel: kembalikan stok, poin, & voucher
      if (status === 'cancel' && order.status !== 'cancel') {
        await this.orderService.restoreStockForOrder(tx, orderId);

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
            orderId,
          )
          .catch(() => {});
      }

      // Jika diselesaikan dan status sebelumnya bukan completed: beri reward loyalty points (5% dari total belanja, 1 Pts = Rp 100)
      if (status === 'completed' && order.status !== 'completed') {
        const earnedPoints = Math.floor(
          (Number(order.total_amount) * 0.05) / 100,
        );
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

      return tx.orders.update({
        where: { id: orderId },
        data: { status: status as PrismaOrderStatus },
        select: {
          id: true,
          order_number: true,
          status: true,
        },
      });
    });

    if (status === 'cancel' && order.status !== 'cancel') {
      await this.orderService.invalidateProductCache();
    }

    return updated;
  }
}