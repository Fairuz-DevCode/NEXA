import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

type AuthReq = { user: { id: number } };

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly service: CartService) {}

  @Get()
  async get(@Req() req: AuthReq) {
    return {
      status: 'success',
      message: 'Keranjang berhasil diambil',
      payload: await this.service.get(req.user.id),
    };
  }

  @Post('items')
  async add(@Req() req: AuthReq, @Body() dto: AddCartItemDto) {
    return {
      status: 'success',
      message: 'Produk berhasil ditambahkan ke keranjang',
      payload: await this.service.add(req.user.id, dto),
    };
  }

  @Patch('items/:id')
  async update(
    @Req() req: AuthReq,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return {
      status: 'success',
      message: 'Jumlah produk berhasil diperbarui',
      payload: await this.service.update(req.user.id, id, dto.quantity),
    };
  }

  @Delete('items/:id')
  async remove(@Req() req: AuthReq, @Param('id', ParseIntPipe) id: number) {
    await this.service.remove(req.user.id, id);
    return {
      status: 'success',
      message: 'Produk berhasil dihapus dari keranjang',
    };
  }
}
