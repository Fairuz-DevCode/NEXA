import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { ToggleWishlistDto } from './dto';

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  async getWishlist(userId: number) {
    const items = await this.prisma.wishlists.findMany({
      where: {
        user_id: userId,
        products: { deleted_at: null },
      },
      orderBy: { created_at: 'desc' },
      include: {
        products: {
          include: {
            categories: {
              select: { name: true },
            },
          },
        },
      },
    });

    return items.map((w) => ({
      id: w.id,
      product_id: w.product_id,
      created_at: w.created_at,
      name: w.products?.name,
      slug: w.products?.slug,
      price: w.products?.price,
      img_url: w.products?.img_url,
      category_name: w.products?.categories?.name,
    }));
  }

  async toggleWishlist(userId: number, payload: ToggleWishlistDto) {
    const { productId } = payload;

    const existing = await this.prisma.wishlists.findUnique({
      where: {
        user_id_product_id: {
          user_id: userId,
          product_id: productId,
        },
      },
    });

    if (existing) {
      await this.prisma.wishlists.delete({
        where: { id: existing.id },
      });
      return { inWishlist: false };
    }

    const productExists = await this.prisma.products.findFirst({
      where: { id: productId, deleted_at: null },
      select: { id: true },
    });

    if (!productExists) {
      throw new NotFoundException('Product not found');
    }

    await this.prisma.wishlists.create({
      data: {
        user_id: userId,
        product_id: productId,
      },
    });

    return { inWishlist: true };
  }
}