import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import crypto from 'node:crypto';
import { PrismaService } from '../../core/prisma/prisma.service';
import { MidtransService } from '../../integrations/midtrans/midtrans.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
@Injectable()
export class PaymentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly midtrans: MidtransService,
  ) {}
  async create(userId: number, dto: CreatePaymentDto) {
    const order = await this.prisma.orders.findUnique({
      where: { id: dto.order_id },
    });
    if (!order || order.user_id !== userId)
      throw new NotFoundException('Pesanan tidak ditemukan');
    if (order.status !== 'pending')
      throw new BadRequestException(
        'Transaksi pembayaran sudah ada atau pesanan tidak valid',
      );
    const transaction =
      dto.payment_type === 'qris'
        ? await this.midtrans.coreApi.charge({
            payment_type: 'qris',
            transaction_details: {
              order_id: order.order_number,
              gross_amount: order.total_amount,
            },
          })
        : await this.midtrans.snap.createTransaction({
            transaction_details: {
              order_id: order.order_number,
              gross_amount: order.total_amount,
            },
            credit_card: { secure: true },
          });
    const paymentUrl = transaction.redirect_url ?? JSON.stringify(transaction);
    const payment = await this.prisma.payments.create({
      data: {
        order_id: order.id,
        payment_type: dto.payment_type,
        transaction_status: 'pending',
        payment_url: paymentUrl,
      },
    });
    return {
      ...payment,
      gross_amount: Number(order.total_amount),
      snap_token: transaction.token,
    };
  }
  async notification(payload: any) {
    if (!payload?.order_id || !payload?.transaction_status)
      throw new BadRequestException('Payload not valid');
    const order = await this.prisma.orders.findFirst({
      where: {
        order_number: String(payload.order_id).split('-').slice(0, 3).join('-'),
      },
    });
    if (!order) return;
    const status =
      payload.transaction_status === 'settlement' ||
      payload.transaction_status === 'capture'
        ? 'settlement'
        : payload.transaction_status === 'expire'
          ? 'expire'
          : 'cancel';
    await this.prisma.$transaction([
      this.prisma.payments.updateMany({
        where: { order_id: order.id },
        data: { transaction_status: status as any },
      }),
      this.prisma.orders.update({
        where: { id: order.id },
        data: {
          status:
            status === 'settlement'
              ? 'paid'
              : status === 'cancel'
                ? 'cancel'
                : order.status,
        },
      }),
    ]);
  }
  async detail(userId: number, id: number, role = 'user') {
    const order = await this.prisma.orders.findUnique({
      where: { id },
      include: { payments: { orderBy: { created_at: 'desc' }, take: 1 } },
    });
    if (
      !order ||
      (order.user_id !== userId && role !== 'admin') ||
      !order.payments[0]
    )
      throw new NotFoundException('Detail pembayaran tidak ditemukan');
    return {
      ...order.payments[0],
      order_status: order.status,
      gross_amount: Number(order.total_amount),
    };
  }
}
