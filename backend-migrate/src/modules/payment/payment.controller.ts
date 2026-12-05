import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentService } from './payment.service';
type AuthReq = { user: { id: number; role?: string } };
@Controller('payments')
export class PaymentController {
  constructor(private readonly service: PaymentService) {}
  @Post('notification')
  @HttpCode(HttpStatus.OK)
  async notification(@Body() body: any) {
    await this.service.notification(body);
    return {
      status: 'success',
      message: 'Notifikasi pembayaran berhasil diproses',
    };
  }
  @Post() @UseGuards(JwtAuthGuard) async create(
    @Req() r: AuthReq,
    @Body() d: CreatePaymentDto,
  ) {
    return { status: 'success', data: await this.service.create(r.user.id, d) };
  }
  @Get('order/:orderId') @UseGuards(JwtAuthGuard) async detail(
    @Req() r: AuthReq,
    @Param('orderId', ParseIntPipe) id: number,
  ) {
    return {
      status: 'success',
      data: await this.service.detail(r.user.id, id, r.user.role),
    };
  }
}
