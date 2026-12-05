import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { WishlistService } from './wishlist.service';
import { ToggleWishlistDto } from './dto/toggle-wishlist.dto';
type AuthReq = { user: { id: number } };

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly service: WishlistService) {}
  @Get() async get(@Req() req: AuthReq) {
    return { status: 'success', data: await this.service.get(req.user.id) };
  }
  @Post('toggle')
  @HttpCode(HttpStatus.OK)
  async toggle(@Req() req: AuthReq, @Body() dto: ToggleWishlistDto) {
    const result = await this.service.toggle(req.user.id, dto.productId);
    return {
      status: 'success',
      message: result.inWishlist
        ? 'Wishlist berhasil ditambahkan'
        : 'Wishlist berhasil dihapus',
      data: result,
    };
  }
}
