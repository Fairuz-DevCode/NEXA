import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../core/prisma/prisma.service";
import { CreateReviewDto } from "./dto/create-review.dto";

@Injectable()
export class ReviewService {
  constructor(private readonly prisma: PrismaService) {}

  async getReviewsByProduct(productId: number) {
    const [reviews, agg] = await Promise.all([
      this.prisma.product_reviews.findMany({
        where: { product_id: productId },
        orderBy: { created_at: "desc" },
        include: {
          users: {
            select: { name: true },
          },
        },
      }),
      this.prisma.product_reviews.aggregate({
        where: { product_id: productId },
        _avg: { rating: true },
        _count: { id: true },
      }),
    ]);

    return {
      stats: {
        avg_rating: agg._avg.rating ? Number(agg._avg.rating.toFixed(1)) : 0,
        total_reviews: agg._count.id || 0,
      },
      reviews: reviews.map((r) => ({
        id: r.id,
        product_id: r.product_id,
        rating: r.rating,
        comment: r.comment,
        created_at: r.created_at,
        user_name: r.users?.name || "Anonim",
      })),
    };
  }

  async addReview(userId: number, productId: number, dto: CreateReviewDto) {
    try {
      return await this.prisma.product_reviews.create({
        data: {
          user_id: userId,
          product_id: productId,
          rating: dto.rating,
          comment: dto.comment || null,
        },
      });
    } catch (error: any) {
      if (error?.code === "P2003") {
        throw new NotFoundException("Product not found");
      }
      throw error;
    }
  }
}