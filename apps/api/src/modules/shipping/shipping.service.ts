import {
  BadGatewayException,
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
    let destinationPostalCode = body?.destination_postal_code;
    let originPostalCode = body?.origin_postal_code;
    let originInfo: { store_name?: string; city?: string; postal_code?: string } | undefined;

    if (!destinationPostalCode && body?.address_id !== undefined && body?.address_id !== null) {
      const addr = await this.prisma.addresses.findUnique({
        where: { id: Number(body.address_id) },
      });
      if (!addr) throw new NotFoundException('Alamat tujuan tidak ditemukan');
      destinationPostalCode = addr.postal_code;
    }

    if (!originPostalCode) {
      const store = await this.prisma.store_settings.findFirst({
        where: { is_active: true },
        orderBy: [{ is_primary: 'desc' }, { id: 'asc' }],
      });
      if (!store) {
        return {
          store_configured: false,
          options: [],
          message: 'Alamat asal toko / gudang pengiriman belum diatur oleh admin.',
        };
      }
      originPostalCode = store.postal_code;
      originInfo = {
        store_name: store.store_name ?? undefined,
        city: store.city ?? undefined,
        postal_code: store.postal_code ?? undefined,
      };
    }

    const items =
      Array.isArray(body?.items) && body.items.length > 0
        ? body.items
        : [{ name: 'Streetwear Item', value: 500000, weight: 1000, quantity: 1 }];

    if (!destinationPostalCode)
      throw new BadRequestException('Tujuan pengiriman wajib diisi');

    const rates = await this.biteship.calculateRates({
      destinationPostalCode,
      originPostalCode,
      items,
    });
    return {
      store_configured: true,
      origin: originInfo,
      options: rates,
    };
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
    const [user, store] = await Promise.all([
      this.prisma.users.findUnique({ where: { id: order.user_id } }),
      this.prisma.store_settings.findFirst(),
    ]);
    let shipping = order.shippings[0];

    // If no Biteship waybill yet, create shipment order on Biteship API now
    if (!shipping?.tracking_number) {
      const rawCourier = (shipping?.courier_name || 'jne reg').toLowerCase();
      let courierCompany = 'jne';
      let courierType = 'reg';
      if (rawCourier.includes('sicepat')) {
        courierCompany = 'sicepat';
        courierType = rawCourier.includes('best') ? 'best' : 'reg';
      } else if (rawCourier.includes('jnt') || rawCourier.includes('j&t')) {
        courierCompany = 'jnt';
        courierType = 'ez';
      } else if (rawCourier.includes('anteraja')) {
        courierCompany = 'anteraja';
        courierType = 'reg';
      } else if (rawCourier.includes('jne')) {
        courierCompany = 'jne';
        courierType = rawCourier.includes('yes') ? 'yes' : rawCourier.includes('oke') ? 'oke' : 'reg';
      }

      const destAddrRaw = [
        order.shipping_street_address || order.addresses?.street_address,
        order.addresses?.district,
        order.shipping_city || order.addresses?.city,
        order.addresses?.province,
      ]
        .filter(Boolean)
        .join(', ');

      try {
        const shipment = await this.biteship.createOrder({
          orderNumber: `${order.order_number}-${Date.now().toString().slice(-4)}`,
          recipientName:
            order.shipping_recipient_name ||
            order.addresses?.recipient_name ||
            user?.name ||
            'Pelanggan',
          recipientPhone:
            order.shipping_phone ||
            order.addresses?.phone ||
            user?.phone ||
            '08123456789',
          destinationAddress: destAddrRaw || 'Jakarta, Indonesia',
          destinationPostalCode:
            order.shipping_postal_code ||
            order.addresses?.postal_code ||
            '11440',
          courierCompany,
          courierType,
          items: order.order_items.map((it) => ({
            name: it.product_name || it.products?.name || 'Footwear',
            quantity: it.quantity || 1,
            price: Number(it.price || 100000),
            weight: 800,
          })),
        });

        if (shipping) {
          shipping = await this.prisma.shippings.update({
            where: { id: shipping.id },
            data: {
              tracking_number: shipment.trackingNumber,
              courier_name: `${courierCompany.toUpperCase()} ${courierType.toUpperCase()}`,
              shipping_status: 'pending',
            },
          });
        } else {
          shipping = await this.prisma.shippings.create({
            data: {
              order_id: order.id,
              courier_name: `${courierCompany.toUpperCase()} ${courierType.toUpperCase()}`,
              tracking_number: shipment.trackingNumber,
              shipping_status: 'pending',
            },
          });
        }
      } catch (err) {
        throw new BadGatewayException(
          `Gagal membuat resi di Biteship: ${(err as Error).message}`,
        );
      }
    }

    const esc = (v: unknown) =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const courier = esc((shipping?.courier_name || 'JNE REG').toUpperCase());
    const rawTracking = shipping.tracking_number!;
    const tracking = esc(rawTracking);
    const isBiteshipWaybill = true;

    const recipient = esc(
      order.shipping_recipient_name ||
        order.addresses?.recipient_name ||
        user?.name ||
        'Pelanggan',
    );
    const phone = esc(
      order.shipping_phone || order.addresses?.phone || user?.phone || '-',
    );
    const destAddr = esc(
      [
        order.shipping_street_address || order.addresses?.street_address,
        order.addresses?.district,
        order.shipping_city || order.addresses?.city,
        order.addresses?.province,
        order.shipping_postal_code || order.addresses?.postal_code,
      ]
        .filter(Boolean)
        .join(', '),
    );
    const destCity = esc(
      (order.shipping_city || order.addresses?.city || 'INDONESIA').toUpperCase(),
    );
    const destPostal = esc(
      order.shipping_postal_code || order.addresses?.postal_code || '-',
    );

    const originName = esc(store?.store_name || 'NEXA STREETWEAR');
    const originPhone = esc(store?.contact_phone || '0812-3456-7890');
    const originAddr = esc(
      [
        store?.street_address,
        store?.district,
        store?.city,
        store?.province,
        store?.postal_code,
      ]
        .filter(Boolean)
        .join(', ') || 'Jakarta, Indonesia',
    );

    const totalQty = order.order_items.reduce(
      (sum, it) => sum + (Number(it.quantity) || 1),
      0,
    );
    const estWeightKg = ((totalQty * 800) / 1000).toFixed(1);
    const orderDate = order.created_at
      ? new Date(order.created_at).toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '-';

    // Generate deterministic SVG barcode bars from tracking string
    const bars: string[] = [];
    let x = 4;
    for (let i = 0; i < rawTracking.length; i++) {
      const code = rawTracking.charCodeAt(i);
      const w1 = (code % 2) + 1.5;
      const g1 = ((code >> 1) % 2) + 1.2;
      const w2 = ((code >> 2) % 3) + 1;
      const g2 = ((code >> 3) % 2) + 1.2;
      bars.push(`<rect x="${x}" y="0" width="${w1}" height="48" fill="#000"/>`);
      x += w1 + g1;
      bars.push(`<rect x="${x}" y="0" width="${w2}" height="48" fill="#000"/>`);
      x += w2 + g2;
    }
    const svgWidth = Math.max(220, Math.ceil(x + 4));

    const itemsRows = order.order_items
      .map(
        (it, idx) => `
        <tr>
          <td style="padding:4px 6px;border-bottom:1px solid #e5e7eb;">${idx + 1}. ${esc(it.product_name || it.products?.name || 'Produk')}</td>
          <td style="padding:4px 6px;border-bottom:1px solid #e5e7eb;text-align:center;">${esc(it.size || '-')}</td>
          <td style="padding:4px 6px;border-bottom:1px solid #e5e7eb;text-align:center;font-weight:700;">${it.quantity}</td>
        </tr>`,
      )
      .join('');

    return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Label Resi ${esc(order.order_number)}</title>
  <style>
    @page { size: 100mm 150mm; margin: 4mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f3f4f6;
      color: #111827;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
    }
    .toolbar {
      margin-bottom: 12px;
      display: flex;
      gap: 8px;
    }
    .btn-print {
      background: #111827;
      color: #fff;
      border: none;
      padding: 8px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-print:hover { background: #1f2937; }
    .label {
      width: 378px;
      background: #fff;
      border: 2px solid #111827;
      border-radius: 6px;
      overflow: hidden;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-bottom: 2px solid #111827;
      background: #111827;
      color: #fff;
    }
    .brand { font-size: 15px; font-weight: 900; letter-spacing: 0.08em; }
    .courier-box {
      background: #fff;
      color: #111827;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 900;
      letter-spacing: 0.04em;
    }
    .barcode-section {
      padding: 12px;
      text-align: center;
      border-bottom: 1.5px dashed #111827;
    }
    .waybill-label {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #6b7280;
      margin-bottom: 4px;
    }
    .waybill-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 0.08em;
      margin-top: 6px;
    }
    .badge-source {
      display: inline-block;
      margin-top: 4px;
      font-size: 9px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 3px;
      border: 1px solid #111827;
    }
    .meta-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-bottom: 1.5px solid #111827;
      font-size: 10px;
    }
    .meta-cell {
      padding: 6px 8px;
      border-right: 1px solid #d1d5db;
    }
    .meta-cell:last-child { border-right: none; }
    .meta-key { font-size: 8px; color: #6b7280; text-transform: uppercase; font-weight: 700; }
    .meta-val { font-weight: 800; margin-top: 1px; }
    .addr-grid {
      display: grid;
      grid-template-columns: 1fr;
      border-bottom: 1.5px solid #111827;
    }
    .addr-box { padding: 10px 12px; }
    .addr-box + .addr-box { border-top: 1px dashed #9ca3af; background: #f9fafb; }
    .addr-tag {
      display: inline-block;
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      background: #111827;
      color: #fff;
      padding: 2px 6px;
      border-radius: 3px;
      margin-bottom: 5px;
    }
    .addr-tag.origin { background: #4b5563; }
    .addr-name { font-size: 13px; font-weight: 800; }
    .addr-phone { font-size: 11px; font-weight: 600; color: #374151; margin-top: 1px; }
    .addr-text { font-size: 11px; line-height: 1.4; color: #1f2937; margin-top: 4px; }
    .dest-routing {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px solid #e5e7eb;
      font-size: 11px;
      font-weight: 900;
    }
    .items-section { padding: 10px 12px; }
    .items-title {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 6px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th {
      text-align: left;
      font-size: 9px;
      text-transform: uppercase;
      color: #6b7280;
      border-bottom: 1.5px solid #111827;
      padding: 4px 6px;
    }
    .footer {
      padding: 8px 12px;
      border-top: 1.5px solid #111827;
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      color: #4b5563;
      background: #f9fafb;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .label { width: 100%; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="btn-print" onclick="window.print()">Cetak Label Resi (A6 Thermal)</button>
  </div>
  <div class="label">
    <div class="header">
      <div class="brand">NEXA STREETWEAR</div>
      <div class="courier-box">${courier}</div>
    </div>

    <div class="barcode-section">
      <div class="waybill-label">Nomor Resi / Waybill ${isBiteshipWaybill ? '(Biteship)' : '(Internal)'}</div>
      <svg viewBox="0 0 ${svgWidth} 48" width="100%" height="52" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        ${bars.join('')}
      </svg>
      <div class="waybill-code">${tracking}</div>
      <span class="badge-source">ORDER: ${esc(order.order_number)}</span>
    </div>

    <div class="meta-strip">
      <div class="meta-cell">
        <div class="meta-key">Tanggal</div>
        <div class="meta-val">${orderDate}</div>
      </div>
      <div class="meta-cell">
        <div class="meta-key">Total Qty</div>
        <div class="meta-val">${totalQty} Pcs</div>
      </div>
      <div class="meta-cell">
        <div class="meta-key">Berat Est.</div>
        <div class="meta-val">${estWeightKg} kg</div>
      </div>
    </div>

    <div class="addr-grid">
      <div class="addr-box">
        <span class="addr-tag">Penerima</span>
        <div class="addr-name">${recipient}</div>
        <div class="addr-phone">${phone}</div>
        <div class="addr-text">${destAddr}</div>
        <div class="dest-routing">
          <span>${destCity}</span>
          <span>KODE POS: ${destPostal}</span>
        </div>
      </div>
      <div class="addr-box">
        <span class="addr-tag origin">Pengirim</span>
        <div class="addr-name">${originName}</div>
        <div class="addr-phone">${originPhone}</div>
        <div class="addr-text">${originAddr}</div>
      </div>
    </div>

    <div class="items-section">
      <div class="items-title">Daftar Produk (${totalQty} Item)</div>
      <table>
        <thead>
          <tr>
            <th>Produk</th>
            <th style="text-align:center;">Size</th>
            <th style="text-align:center;">Qty</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <span>Powered by Biteship Logistics</span>
      <span>NON-COD / LUNAS</span>
    </div>
  </div>
</body>
</html>`;
  }
}
