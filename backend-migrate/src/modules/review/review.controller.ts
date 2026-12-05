import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewService } from './review.service';
type AuthReq = { user: { id: number } };
@Controller('products')
export class ReviewController {
  constructor(private readonly service: ReviewService) {}
  @Get(':productId/reviews') async get(
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return { status: 'success', data: await this.service.get(productId) };
  }
  @Post(':productId/reviews') @UseGuards(JwtAuthGuard) async create(
    @Req() req: AuthReq,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateReviewDto,
  ) {
    return {
      status: 'success',
      message: 'Review berhasil ditambahkan',
      data: await this.service.create(req.user.id, productId, dto),
    };
  }
}
