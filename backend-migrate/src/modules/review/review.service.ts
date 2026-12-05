import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
@Injectable()
export class ReviewService {
  constructor(private readonly prisma: PrismaService) {}
  async get(productId: number) {
    const [reviews, aggregate] = await Promise.all([
      this.prisma.product_reviews.findMany({
        where: { product_id: productId },
        orderBy: { created_at: 'desc' },
        include: { users: { select: { name: true } } },
      }),
      this.prisma.product_reviews.aggregate({
        where: { product_id: productId },
        _avg: { rating: true },
        _count: { id: true },
      }),
    ]);
    return {
      stats: {
        avg_rating: aggregate._avg.rating
          ? Number(aggregate._avg.rating.toFixed(1))
          : 0,
        total_reviews: aggregate._count.id,
      },
      reviews: reviews.map((review) => ({
        id: review.id,
        product_id: review.product_id,
        rating: review.rating,
        comment: review.comment,
        created_at: review.created_at,
        user_name: review.users?.name ?? 'Anonim',
      })),
    };
  }
  create(
    userId: number,
    productId: number,
    dto: { rating: number; comment?: string },
  ) {
    return this.prisma.product_reviews.create({
      data: {
        user_id: userId,
        product_id: productId,
        rating: dto.rating,
        comment: dto.comment,
      },
    });
  }
}
