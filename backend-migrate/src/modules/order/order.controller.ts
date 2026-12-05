import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { ValidatePromoDto } from './dto/validate-promo.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderService } from './order.service';
type AuthReq = { user: { id: number; role?: string } };
@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(private readonly service: OrderService) {}
  @Post() async create(@Req() r: AuthReq, @Body() d: CreateOrderDto) {
    return {
      status: 'success',
      message: 'Pesanan berhasil dibuat',
      data: await this.service.create(r.user.id, d),
    };
  }
  @Post('validate-promo') async promo(
    @Req() r: AuthReq,
    @Body() d: ValidatePromoDto,
  ) {
    return {
      status: 'success',
      data: await this.service.validatePromo(r.user.id, d),
    };
  }
  @Get('admin') @UseGuards(RolesGuard) @Roles('admin') async admin(
    @Query() q: any,
  ) {
    return { status: 'success', data: await this.service.adminList(q) };
  }
  @Get() async list(@Req() r: AuthReq, @Query() q: any) {
    const x = await this.service.list(r.user.id, q);
    return {
      status: 'success',
      data: x.orders,
      pagination: x.pagination,
      counts: x.counts,
    };
  }
  @Get(':id') async detail(
    @Req() r: AuthReq,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return {
      status: 'success',
      data: await this.service.detail(r.user.id, id, r.user.role),
    };
  }
  @Patch(':id/cancel') async cancel(
    @Req() r: AuthReq,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return {
      status: 'success',
      data: await this.service.cancel(r.user.id, id),
    };
  }
  @Patch(':id/status') @UseGuards(RolesGuard) @Roles('admin') async status(
    @Param('id', ParseIntPipe) id: number,
    @Body() d: UpdateOrderStatusDto,
  ) {
    return {
      status: 'success',
      data: await this.service.updateStatus(id, d.status),
    };
  }
}
