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
import { CreatePaymentDto, MidtransNotificationDto } from './dto';
import { PaymentService } from './payment.service';

type AuthenticatedRequest = { user: { id: number; role: string } };

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  createPayment(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreatePaymentDto,
  ) {
    return this.paymentService.createPayment(req.user.id, dto);
  }

  @Post('notification')
  @HttpCode(HttpStatus.OK)
  processNotification(@Body() dto: MidtransNotificationDto) {
    return this.paymentService.processNotification(dto);
  }

  @Get(':orderId')
  @UseGuards(JwtAuthGuard)
  getPaymentDetail(
    @Req() req: AuthenticatedRequest,
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    return this.paymentService.getPaymentDetail(
      req.user.id,
      orderId,
      req.user.role,
    );
  }
}