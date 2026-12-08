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
  async getLabelHtml(orderId: number): Promise<string> {
    const order = await this.prisma.orders.findUnique({
      where: { id: orderId },
      include: {
        addresses: true,
        order_items: { include: { products: true } },
        shippings: { orderBy: { id: 'desc' }, take: 1 },
      },
    });
    if (!order) throw new NotFoundException('Pesanan tidak ditemukan');
    const user = await this.prisma.users.findUnique({
      where: { id: order.user_id },
    });
    const shipping = order.shippings[0];
    const esc = (v: unknown) =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    const courier = esc((shipping?.courier_name || 'JNE').toUpperCase());
    const tracking = esc(
      shipping?.tracking_number || `NX-${order.order_number || order.id}`,
    );
    const recipient = esc(
      order.addresses?.recipient_name || user?.name || 'Pelanggan',
    );
    const phone = esc(order.addresses?.phone || user?.phone || '-');
    const destAddr = esc(
      [
        order.addresses?.street_address,
        order.addresses?.district,
        order.addresses?.city,
        order.addresses?.province,
        order.addresses?.postal_code,
      ]
        .filter(Boolean)
        .join(', '),
    );
    const itemsHtml = order.order_items
      .map(
        (it) =>
          `<li>${esc(it.product_name || it.products?.name || 'Produk')} x${it.quantity}</li>`,
      )
      .join('');
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Label ${esc(order.order_number)}</title><style>body{font-family:monospace;padding:16px;max-width:420px;margin:auto}h2{margin:0 0 8px}hr{border:none;border-top:1px dashed #333;margin:10px 0}</style></head><body><h2>NEXA STREETWEAR — ${courier}</h2><div><strong>Resi:</strong> ${tracking}</div><div><strong>Order:</strong> ${esc(order.order_number)}</div><hr><div><strong>Penerima:</strong> ${recipient} (${phone})</div><div>${destAddr}</div><hr><strong>Daftar Barang:</strong><ul>${itemsHtml}</ul></body></html>`;
  }
}
