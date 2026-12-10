import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../core/prisma/prisma.service';
import { AddCartItemDto, UpdateCartItemDto } from './dto';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async addItem(userId: number, payload: AddCartItemDto) {
    const { product_id, product_variant_id, quantity } = payload;
    let resolvedVariantId = product_variant_id;

    // Jika variant belum ditentukan (Quick Add dari Product Card), pilih variant tersedia pertama
    if (resolvedVariantId === undefined || resolvedVariantId === null) {
      const defaultVariant =
        (await this.prisma.product_variants.findFirst({
          where: {
            product_id,
            deleted_at: null,
            stock: { gt: 0 },
          },
          orderBy: { id: 'asc' },
        })) ||
        (await this.prisma.product_variants.findFirst({
          where: {
            product_id,
            deleted_at: null,
          },
          orderBy: { id: 'asc' },
        }));

      if (!defaultVariant) {
        throw new BadRequestException(
          'Produk ini belum memiliki varian ukuran yang tersedia',
        );
      }

      resolvedVariantId = defaultVariant.id;
    }

    const variant = await this.prisma.product_variants.findFirst({
      where: { id: resolvedVariantId, deleted_at: null },
      select: {
        id: true,
        product_id: true,
        size: true,
        stock: true,
      },
    });

    if (!variant || variant.product_id !== product_id) {
      throw new NotFoundException('Product or variant not found');
    }

    if (quantity > variant.stock) {
      throw new BadRequestException('Requested quantity exceeds available stock');
    }

    const cart = await this.findOrCreateCart(userId);

    const existingItem = await this.prisma.cart_items.findFirst({
      where: {
        cart_id: cart.id,
        product_variant_id: resolvedVariantId,
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > variant.stock) {
        throw new BadRequestException(
          'Requested quantity exceeds available stock',
        );
      }

      return this.prisma.cart_items.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    }

    return this.prisma.cart_items.create({
      data: {
        cart_id: cart.id,
        product_id,
        product_variant_id: resolvedVariantId,
        quantity,
      },
    });
  }

  async getUserCart(userId: number) {
    const cart = await this.findOrCreateCart(userId);

    const items = await this.prisma.cart_items.findMany({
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

    const formattedItems = items.map((ci) => {
      const price = Number(ci.products?.price ?? 0);
      return {
        id: ci.id,
        product_id: ci.product_id,
        product_name: ci.products?.name ?? null,
        product_img_url: ci.products?.img_url ?? null,
        product_variant_id: ci.product_variant_id,
        size: ci.product_variants?.size ?? null,
        price,
        quantity: ci.quantity,
        subtotal: price * ci.quantity,
      };
    });

    const totalPrice = formattedItems.reduce(
      (acc, item) => acc + item.subtotal,
      0,
    );

    return {
      id: cart.id,
      user_id: userId,
      items: formattedItems,
      total_price: totalPrice,
    };
  }

  async updateItemQuantity(
    userId: number,
    itemId: number,
    payload: UpdateCartItemDto,
  ) {
    const item = await this.prisma.cart_items.findUnique({
      where: { id: itemId },
      include: { carts: { select: { user_id: true } } },
    });

    if (!item || item.carts?.user_id !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    const variant = await this.prisma.product_variants.findFirst({
      where: { id: item.product_variant_id, deleted_at: null },
      select: { stock: true },
    });

    if (!variant || payload.quantity > variant.stock) {
      throw new BadRequestException(
        'Quantity must be greater than 0 and not exceed stock',
      );
    }

    return this.prisma.cart_items.update({
      where: { id: itemId },
      data: { quantity: payload.quantity },
    });
  }

  async removeItem(userId: number, itemId: number): Promise<boolean> {
    const item = await this.prisma.cart_items.findUnique({
      where: { id: itemId },
      include: { carts: { select: { user_id: true } } },
    });

    if (!item || item.carts?.user_id !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    await this.prisma.cart_items.delete({
      where: { id: itemId },
    });

    return true;
  }

  // Helper untuk dipakai internal maupun saat checkout di OrderService
  async findOrCreateCart(
    userId: number,
    tx?: Prisma.TransactionClient,
  ): Promise<{ id: number; user_id: number }> {
    const db = tx ?? this.prisma;
    return db.carts.upsert({
      where: { user_id: userId },
      update: {},
      create: { user_id: userId },
      select: { id: true, user_id: true },
    });
  }

  async clearCartItems(
    cartId: number,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const db = tx ?? this.prisma;
    await db.cart_items.deleteMany({
      where: { cart_id: cartId },
    });
  }
}