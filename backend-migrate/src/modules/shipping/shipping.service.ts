import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { BiteshipService } from '../../integrations/biteship/biteship.service';
import { UpdateShippingDto } from './dto/update-shipping.dto';
@Injectable()
export class ShippingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly biteship: BiteshipService,
  ) {}
  async update(id: number, dto: UpdateShippingDto) {
    const order = await this.prisma.orders.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Pesanan tidak ditemukan');
    if (!['paid', 'shipped', 'completed'].includes(String(order.status)))
      throw new BadRequestException('Pesanan harus sudah dibayar');
    const existing = await this.prisma.shippings.findFirst({
      where: { order_id: id },
      orderBy: { id: 'desc' },
    });
    const shippingData = {
      courier_name: dto.courier,
      tracking_number: dto.tracking_number,
      shipping_status: (dto.shipping_status === 'shipped'
        ? 'in_transit'
        : dto.shipping_status) as any,
      shipped_at: ['shipped', 'in_transit'].includes(dto.shipping_status)
        ? new Date()
        : undefined,
    };
    const shipping = existing
      ? await this.prisma.shippings.update({
          where: { id: existing.id },
          data: shippingData,
        })
      : await this.prisma.shippings.create({
          data: { order_id: id, ...shippingData },
        });
    await this.prisma.orders.update({
      where: { id },
      data: { status: 'shipped' },
    });
    return shipping;
  }
  async get(userId: number, id: number, role = 'user') {
    const order = await this.prisma.orders.findUnique({ where: { id } });
    if (!order || (order.user_id !== userId && role !== 'admin'))
      throw new NotFoundException('Informasi pengiriman tidak ditemukan');
    const shipping = await this.prisma.shippings.findFirst({
      where: { order_id: id },
      orderBy: { id: 'desc' },
    });
    if (!shipping)
      throw new NotFoundException('Informasi pengiriman tidak ditemukan');
    return shipping;
  }
  async complete(userId: number, id: number) {
    const order = await this.prisma.orders.findUnique({ where: { id } });
    const shipping = await this.prisma.shippings.findFirst({
      where: { order_id: id },
    });
    if (!order || order.user_id !== userId)
      throw new NotFoundException('Pesanan tidak ditemukan');
    if (
      !shipping ||
      !['in_transit', 'delivered'].includes(String(shipping.shipping_status))
    )
      throw new BadRequestException('Pesanan belum dikirim');
    await this.prisma.$transaction([
      this.prisma.shippings.update({
        where: { id: shipping.id },
        data: {
          shipping_status: 'delivered',
          shipped_at: shipping.shipped_at ?? new Date(),
        },
      }),
      this.prisma.orders.update({
        where: { id },
        data: { status: 'completed' },
      }),
    ]);
    return {
      order_id: id,
      shipping_status: 'delivered',
      order_status: 'completed',
    };
  }
  async calculate(body: any) {
    if (!body?.destination_postal_code || !body?.items?.length)
      throw new BadRequestException('Tujuan dan item pengiriman wajib diisi');
    const rates = await this.biteship.calculateRates({
      destinationPostalCode: body.destination_postal_code,
      originPostalCode: body.origin_postal_code,
      items: body.items,
    });
    return { options: rates };
  }
}
