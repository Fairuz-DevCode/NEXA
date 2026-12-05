import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: number) {
    const rows = await this.prisma.wishlists.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      include: {
        products: { include: { categories: { select: { name: true } } } },
      },
    });
    return rows.map((row) => ({
      id: row.id,
      product_id: row.product_id,
      created_at: row.created_at,
      name: row.products.name,
      slug: row.products.slug,
      price: row.products.price,
      img_url: row.products.img_url,
      category_name: row.products.categories.name,
    }));
  }

  async toggle(userId: number, productId: number) {
    const existing = await this.prisma.wishlists.findUnique({
      where: { user_id_product_id: { user_id: userId, product_id: productId } },
    });
    if (existing) {
      await this.prisma.wishlists.delete({ where: { id: existing.id } });
      return { inWishlist: false };
    }
    await this.prisma.wishlists.create({
      data: { user_id: userId, product_id: productId },
    });
    return { inWishlist: true };
  }
}
