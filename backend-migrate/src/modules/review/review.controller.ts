import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CreateReviewDto } from "./dto/create-review.dto";
import { ReviewService } from "./review.service";

@Controller("products/:productId/reviews")
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get()
  async getProductReviews(@Param("productId", ParseIntPipe) productId: number) {
    const data = await this.reviewService.getReviewsByProduct(productId);
    return {
      status: "success",
      data,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createReview(
    @Req() req: any,
    @Param("productId", ParseIntPipe) productId: number,
    @Body() dto: CreateReviewDto
  ) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException("Unauthorized");
    }

    const review = await this.reviewService.addReview(userId, productId, dto);
    return {
      status: "success",
      message: "Review added successfully",
      data: review,
    };
  }
}