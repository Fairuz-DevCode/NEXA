import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly prisma: PrismaService) {}
  private number() {
    return `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  async create(userId: number, dto: CreateOrderDto) {
    const address = await this.prisma.addresses.findFirst({
      where: { id: dto.address_id, user_id: userId, deleted_at: null },
    });
    if (!address) throw new NotFoundException('Alamat tidak ditemukan');
    const cart = await this.prisma.carts.findUnique({
      where: { user_id: userId },
    });
    if (!cart)
      throw new BadRequestException(
        'Keranjang kosong atau stok tidak mencukupi',
      );
    const items = await this.prisma.cart_items.findMany({
      where: { cart_id: cart.id },
      include: { products: true, product_variants: true },
    });
    if (!items.length)
      throw new BadRequestException(
        'Keranjang kosong atau stok tidak mencukupi',
      );
    for (const item of items)
      if (item.quantity > item.product_variants.stock)
        throw new BadRequestException('Stok produk tidak mencukupi');
    const subtotal = items.reduce(
      (sum, item) => sum + item.products.price * item.quantity,
      0,
    );
    const breakdown = await this.calculatePromo(userId, {
      subtotal,
      shippingCost: dto.shipping_cost,
      productVoucherCode: dto.voucher_code,
      shippingVoucherCode: dto.shipping_voucher_code,
      usePoints: dto.use_points,
    });
    const order = await this.prisma.$transaction(async (tx: any) => {
      const created = await tx.orders.create({
        data: {
          order_number: this.number(),
          user_id: userId,
          address_id: dto.address_id,
          total_amount: breakdown.finalTotalAmount,
          shipping_cost: dto.shipping_cost,
          voucher_code: breakdown.productVoucher?.code ?? null,
          shipping_voucher_code: breakdown.shippingVoucher?.code ?? null,
          discount_amount:
            (breakdown.productVoucher?.discountAmount ?? 0) +
            (breakdown.shippingVoucher?.discountAmount ?? 0),
          points_used: breakdown.pointsUsed,
          points_discount: breakdown.pointsDiscount,
          status: 'pending',
          shipping_label: address.label,
          shipping_recipient_name: address.recipient_name,
          shipping_phone: address.phone,
          shipping_street_address: address.street_address,
          shipping_district: address.district,
          shipping_city: address.city,
          shipping_province: address.province,
          shipping_postal_code: address.postal_code,
          shipping_country: address.country,
          shipping_courier_notes: address.courier_notes,
        },
      });
      for (const item of items) {
        await tx.order_items.create({
          data: {
            order_id: created.id,
            product_id: item.product_id,
            product_name: item.products.name,
            size: item.product_variants.size,
            price: item.products.price,
            quantity: item.quantity,
          },
        });
        const changed = await tx.product_variants.updateMany({
          where: { id: item.product_variant_id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (changed.count !== 1)
          throw new BadRequestException('Stok produk tidak mencukupi');
      }
      await tx.shippings.create({
        data: {
          order_id: created.id,
          courier_name: 'PENDING',
          shipping_status: 'pending',
        },
      });
      if (breakdown.pointsUsed > 0) {
        await tx.users.update({
          where: { id: userId },
          data: { loyalty_points: { decrement: breakdown.pointsUsed } },
        });
      }
      for (const voucher of [
        breakdown.productVoucher,
        breakdown.shippingVoucher,
      ]) {
        if (voucher)
          await tx.user_vouchers.upsert({
            where: {
              user_id_voucher_id: {
                user_id: userId,
                voucher_id: voucher.id,
              },
            },
            update: {
              is_used: true,
              used_at: new Date(),
              order_id: created.id,
            },
            create: {
              user_id: userId,
              voucher_id: voucher.id,
              is_used: true,
              used_at: new Date(),
              order_id: created.id,
            },
          });
      }
      await tx.cart_items.deleteMany({ where: { cart_id: cart.id } });
      return created;
    });
    return {
      ...order,
      total_amount: Number(order.total_amount),
      shipping_cost: Number(order.shipping_cost),
    };
  }
  async validatePromo(userId: number, dto: any) {
    const cart = await this.prisma.carts.findUnique({
      where: { user_id: userId },
    });
    const items = cart
      ? await this.prisma.cart_items.findMany({
          where: { cart_id: cart.id },
          include: { products: true },
        })
      : [];
    const subtotal = items.reduce(
      (sum, item) => sum + item.products.price * item.quantity,
      0,
    );
    const breakdown = await this.calculatePromo(userId, {
      subtotal,
      shippingCost: dto.shipping_cost ?? 0,
      productVoucherCode: dto.product_voucher_code,
      shippingVoucherCode: dto.shipping_voucher_code,
      usePoints: dto.use_points,
    });
    return { subtotal, ...breakdown };
  }
  private async calculatePromo(
    userId: number,
    params: {
      subtotal: number;
      shippingCost: number;
      productVoucherCode?: string | null;
      shippingVoucherCode?: string | null;
      usePoints?: boolean;
    },
  ) {
    const { subtotal, shippingCost } = params;
    const productVoucher = params.productVoucherCode
      ? await this.validateVoucher(
          userId,
          params.productVoucherCode,
          false,
          subtotal,
        )
      : null;
    const shippingVoucher = params.shippingVoucherCode
      ? await this.validateVoucher(
          userId,
          params.shippingVoucherCode,
          true,
          subtotal,
        )
      : null;
    const productDiscount = productVoucher
      ? this.voucherDiscount(productVoucher.voucher, subtotal)
      : 0;
    const shippingDiscount = shippingVoucher
      ? Math.min(
          shippingCost,
          shippingVoucher.voucher.discount_value > 0
            ? shippingVoucher.voucher.discount_value
            : shippingCost,
        )
      : 0;
    let pointsUsed = 0;
    let pointsDiscount = 0;
    if (params.usePoints) {
      const user = await this.prisma.users.findUnique({
        where: { id: userId },
        select: { loyalty_points: true },
      });
      pointsDiscount = Math.min(
        Math.max(0, subtotal - productDiscount),
        (user?.loyalty_points ?? 0) * 100,
      );
      pointsUsed = Math.ceil(pointsDiscount / 100);
    }
    const finalShippingCost = Math.max(0, shippingCost - shippingDiscount);
    const finalTotalAmount =
      Math.max(0, subtotal - productDiscount - pointsDiscount) +
      finalShippingCost;
    return {
      productVoucher: productVoucher
        ? { ...productVoucher.voucher, discountAmount: productDiscount }
        : null,
      shippingVoucher: shippingVoucher
        ? { ...shippingVoucher.voucher, discountAmount: shippingDiscount }
        : null,
      pointsUsed,
      pointsDiscount,
      totalDiscount: productDiscount + shippingDiscount + pointsDiscount,
      finalShippingCost,
      finalTotalAmount,
    };
  }
  private async validateVoucher(
    userId: number,
    code: string,
    shipping: boolean,
    subtotal: number,
  ) {
    const cleanCode = code.trim().toUpperCase();
    const voucher = await this.prisma.vouchers.findUnique({
      where: { code: cleanCode },
    });
    if (!voucher)
      throw new NotFoundException(`Voucher '${cleanCode}' tidak ditemukan`);
    if (!voucher.is_active)
      throw new BadRequestException(
        `Voucher '${cleanCode}' sedang tidak aktif`,
      );
    if (voucher.target_user_id && voucher.target_user_id !== userId)
      throw new ForbiddenException(
        `Voucher '${cleanCode}' khusus untuk pelanggan terpilih`,
      );
    const isShipping = voucher.discount_type.toLowerCase().includes('ongkir');
    if (shipping !== isShipping)
      throw new BadRequestException(
        shipping
          ? `Voucher '${cleanCode}' bukan voucher ongkir`
          : `Voucher '${cleanCode}' harus digunakan sebagai voucher ongkir`,
      );
    if (voucher.valid_until && voucher.valid_until < new Date())
      throw new BadRequestException(`Voucher '${cleanCode}' telah kedaluwarsa`);
    if (voucher.quota !== null) {
      const used = await this.prisma.user_vouchers.count({
        where: { voucher_id: voucher.id, is_used: true },
      });
      if (used >= voucher.quota)
        throw new BadRequestException(
          `Kuota voucher '${cleanCode}' telah habis`,
        );
    }
    if (subtotal < voucher.min_purchase)
      throw new BadRequestException(
        `Minimal belanja untuk voucher '${cleanCode}' adalah Rp ${voucher.min_purchase.toLocaleString('id-ID')}`,
      );
    const [usedByUser, usedInOrder] = await Promise.all([
      this.prisma.user_vouchers.findFirst({
        where: {
          user_id: userId,
          voucher_id: voucher.id,
          is_used: true,
        },
        select: { id: true },
      }),
      this.prisma.orders.findFirst({
        where: {
          user_id: userId,
          ...(shipping
            ? { shipping_voucher_code: cleanCode }
            : { voucher_code: cleanCode }),
          status: { not: 'cancel' },
        },
        select: { id: true },
      }),
    ]);
    if (usedByUser || usedInOrder)
      throw new BadRequestException(
        `Anda sudah pernah menggunakan voucher '${cleanCode}'`,
      );
    return {
      voucher: {
        id: voucher.id,
        code: voucher.code,
        description: voucher.description,
        discount_type: voucher.discount_type,
        discount_value: voucher.discount_value,
        max_discount: voucher.max_discount,
        discountType: voucher.discount_type,
      },
    };
  }
  private voucherDiscount(
    voucher: {
      discount_type: string;
      discount_value: number;
      max_discount: number | null;
    },
    subtotal: number,
  ) {
    if (
      voucher.discount_type.includes('%') ||
      voucher.discount_type.toLowerCase().includes('persentase')
    ) {
      const discount = Math.round((subtotal * voucher.discount_value) / 100);
      return Math.min(
        subtotal,
        voucher.max_discount && discount > voucher.max_discount
          ? voucher.max_discount
          : discount,
      );
    }
    return Math.min(subtotal, voucher.discount_value);
  }
  async list(userId: number, query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 4;
    const where: any = { user_id: userId };
    if (query.status && query.status !== 'ALL')
      where.status = String(query.status).toLowerCase();
    const [orders, total] = await Promise.all([
      this.prisma.orders.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { order_items: true, shippings: true },
      }),
      this.prisma.orders.count({ where }),
    ]);
    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: page < Math.ceil(total / limit),
      },
      counts: {},
    };
  }
  async detail(userId: number, id: number, role = 'user') {
    const order = await this.prisma.orders.findUnique({
      where: { id },
      include: { order_items: true, shippings: true },
    });
    if (!order || (order.user_id !== userId && role !== 'admin'))
      throw new NotFoundException('Pesanan tidak ditemukan');
    return order;
  }
  async cancel(userId: number, id: number) {
    const order = await this.detail(userId, id);
    if (['shipped', 'completed'].includes(String(order.status)))
      throw new BadRequestException(
        'Pesanan yang sudah dikirim atau selesai tidak dapat dibatalkan',
      );
    if (order.status === 'cancel') return order;
    return this.prisma.$transaction(async (tx: any) => {
      for (const item of order.order_items) {
        await tx.product_variants.updateMany({
          where: { product_id: item.product_id, size: item.size },
          data: { stock: { increment: item.quantity } },
        });
      }
      if (order.points_used > 0)
        await tx.users.update({
          where: { id: userId },
          data: { loyalty_points: { increment: order.points_used } },
        });
      await tx.user_vouchers.updateMany({
        where: { order_id: order.id },
        data: { is_used: false, used_at: null, order_id: null },
      });
      return tx.orders.update({
        where: { id },
        data: { status: 'cancel' },
      });
    });
  }
  async adminList(query: any) {
    return this.list(0, query);
  }
  async updateStatus(id: number, status: string) {
    const order = await this.prisma.orders.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Pesanan tidak ditemukan');
    return this.prisma.$transaction(async (tx: any) => {
      if (status === 'cancel' && order.status !== 'cancel') {
        const items = await tx.order_items.findMany({
          where: { order_id: id },
        });
        for (const item of items)
          await tx.product_variants.updateMany({
            where: { product_id: item.product_id, size: item.size },
            data: { stock: { increment: item.quantity } },
          });
        if (order.points_used > 0)
          await tx.users.update({
            where: { id: order.user_id },
            data: { loyalty_points: { increment: order.points_used } },
          });
        await tx.user_vouchers.updateMany({
          where: { order_id: id },
          data: { is_used: false, used_at: null, order_id: null },
        });
      }
      if (status === 'completed' && order.status !== 'completed') {
        const points = Math.floor((order.total_amount * 0.05) / 100);
        if (points > 0)
          await tx.users.update({
            where: { id: order.user_id },
            data: { loyalty_points: { increment: points } },
          });
      }
      return tx.orders.update({
        where: { id },
        data: { status: status as any },
      });
    });
  }
}
