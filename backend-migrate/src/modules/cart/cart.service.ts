import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  private async getOrCreateCart(userId: number) {
    return this.prisma.carts.upsert({
      where: { user_id: userId },
      update: {},
      create: { user_id: userId },
      select: { id: true, user_id: true },
    });
  }

  async get(userId: number) {
    const cart = await this.getOrCreateCart(userId);
    const rows = await this.prisma.cart_items.findMany({
      where: { cart_id: cart.id },
      orderBy: { id: 'asc' },
      include: {
        products: { select: { name: true, img_url: true, price: true } },
        product_variants: { select: { size: true } },
      },
    });
    const items = rows.map((row) => ({
      id: row.id,
      product_id: row.product_id,
      product_name: row.products.name,
      product_img_url: row.products.img_url,
      product_variant_id: row.product_variant_id,
      size: row.product_variants.size,
      price: row.products.price,
      quantity: row.quantity,
      subtotal: row.products.price * row.quantity,
    }));
    return {
      ...cart,
      items,
      total_price: items.reduce((sum, item) => sum + item.subtotal, 0),
    };
  }

  async add(userId: number, dto: AddCartItemDto) {
    const variant = dto.product_variant_id
      ? await this.prisma.product_variants.findFirst({
          where: { id: dto.product_variant_id, deleted_at: null },
        })
      : await this.prisma.product_variants.findFirst({
          where: {
            product_id: dto.product_id,
            deleted_at: null,
            stock: { gt: 0 },
          },
          orderBy: { id: 'asc' },
        });

    if (!variant || variant.product_id !== dto.product_id)
      throw new NotFoundException('Produk atau varian tidak ditemukan');
    if (dto.quantity > variant.stock)
      throw new BadRequestException('Jumlah melebihi stok tersedia');

    const cart = await this.getOrCreateCart(userId);
    const existing = await this.prisma.cart_items.findFirst({
      where: { cart_id: cart.id, product_variant_id: variant.id },
    });

    if (existing) {
      if (existing.quantity + dto.quantity > variant.stock)
        throw new BadRequestException('Jumlah melebihi stok tersedia');
      return this.prisma.cart_items.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + dto.quantity },
      });
    }

    return this.prisma.cart_items.create({
      data: {
        cart_id: cart.id,
        product_id: dto.product_id,
        product_variant_id: variant.id,
        quantity: dto.quantity,
      },
    });
  }

  private async getOwnedItem(userId: number, id: number) {
    const item = await this.prisma.cart_items.findUnique({
      where: { id },
      include: {
        carts: { select: { user_id: true } },
        product_variants: { select: { stock: true } },
      },
    });
    if (!item || item.carts.user_id !== userId)
      throw new NotFoundException('Item keranjang tidak ditemukan');
    return item;
  }

  async update(userId: number, id: number, quantity: number) {
    const item = await this.getOwnedItem(userId, id);
    if (quantity > item.product_variants.stock)
      throw new BadRequestException(
        'Jumlah harus lebih dari 0 dan tidak melebihi stok',
      );
    return this.prisma.cart_items.update({
      where: { id },
      data: { quantity },
    });
  }

  async remove(userId: number, id: number) {
    await this.getOwnedItem(userId, id);
    await this.prisma.cart_items.delete({ where: { id } });
  }
}
