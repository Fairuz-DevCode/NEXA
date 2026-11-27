import axios from "axios";
import env from "../../config/env.js";

export interface BiteshipRateOption {
  courier_code: string;
  courier_name: string;
  service_code: string;
  service_name: string;
  full_name: string;
  price: number;
  duration: string;
  description: string;
  shipping_type: string;
}

export class BiteshipService {
  private static baseUrl = "https://api.biteship.com/v1";

  /**
   * Cek tarif ongkir multi-kurir secara live melalui Biteship Sandbox
   */
  static async calculateRates(params: {
    origin_latitude?: number | null;
    origin_longitude?: number | null;
    origin_postal_code?: string | number | null;
    destination_latitude?: number | null;
    destination_longitude?: number | null;
    destination_postal_code?: string | number | null;
    items?: Array<{ name: string; value: number; quantity: number; weight: number }>;
  }): Promise<BiteshipRateOption[]> {
    const apiKey = env.BITESHIP_API_KEY;

    const originLat = params.origin_latitude ?? null;
    const originLng = params.origin_longitude ?? null;
    const originPostal = params.origin_postal_code || env.BITESHIP_ORIGIN_POSTAL_CODE || "61116";

    const destLat = params.destination_latitude ?? null;
    const destLng = params.destination_longitude ?? null;
    const destPostal = params.destination_postal_code || "10110";

    const items = params.items && params.items.length > 0
      ? params.items.map((it) => ({
          name: it.name,
          description: "Fashion & Footwear",
          value: Number(it.value) || 100000,
          quantity: Number(it.quantity) || 1,
          weight: Number(it.weight) || 1000,
        }))
      : [
          {
            name: "NEXA Sneakers & Apparel",
            description: "Shoes",
            value: 890000,
            quantity: 1,
            weight: 1000,
          },
        ];

    if (apiKey) {
      try {
        const ratePayload: Record<string, any> = {
          origin_postal_code: Number(originPostal) || 61116,
          destination_postal_code: Number(destPostal) || 10110,
          couriers: "jne,sicepat,jnt",
          items,
        };
        if (originLat !== null && originLng !== null && Number.isFinite(Number(originLat)) && Number.isFinite(Number(originLng))) {
          ratePayload.origin_latitude = Number(originLat);
          ratePayload.origin_longitude = Number(originLng);
        }
        if (destLat !== null && destLng !== null && Number.isFinite(Number(destLat)) && Number.isFinite(Number(destLng))) {
          ratePayload.destination_latitude = Number(destLat);
          ratePayload.destination_longitude = Number(destLng);
        }

        const response = await axios.post(
          `${this.baseUrl}/rates/couriers`,
          ratePayload,
          {
            headers: {
              Authorization: apiKey,
              "Content-Type": "application/json",
            },
            timeout: 8000,
          }
        );

        if (response.data?.success && Array.isArray(response.data.pricing)) {
          return response.data.pricing.map((p: any) => ({
            courier_code: p.company || p.courier_code,
            courier_name: p.courier_name,
            service_code: p.courier_service_code,
            service_name: p.courier_service_name,
            full_name: `${p.courier_name} ${p.courier_service_name} (${p.duration || "1-3 hari"})`,
            price: Number(p.price || p.shipping_fee || 20000),
            duration: p.duration || "1-3 hari",
            description: p.description || "Layanan Reguler",
            shipping_type: p.shipping_type || "parcel",
          }));
        }
      } catch (err: any) {
        console.warn("Biteship API call warning, falling back to simulated rates:", err.response?.data?.message || err.message);
      }
    }

    // Fallback simulation rates (bila API timeout atau offline)
    return [
      {
        courier_code: "jne",
        courier_name: "JNE",
        service_code: "reg",
        service_name: "Reguler",
        full_name: "JNE Reguler (1-2 hari)",
        price: 19000,
        duration: "1 - 2 hari",
        description: "Layanan reguler",
        shipping_type: "parcel",
      },
      {
        courier_code: "sicepat",
        courier_name: "SiCepat",
        service_code: "reg",
        service_name: "Reguler",
        full_name: "SiCepat Reguler (2-4 hari)",
        price: 14000,
        duration: "2 - 4 hari",
        description: "Layanan reguler",
        shipping_type: "parcel",
      },
      {
        courier_code: "jnt",
        courier_name: "J&T Express",
        service_code: "ez",
        service_name: "EZ",
        full_name: "J&T Express EZ (1-3 hari)",
        price: 20000,
        duration: "1 - 3 hari",
        description: "Layanan reguler",
        shipping_type: "parcel",
      },
    ];
  }

  /**
   * Request booking pengiriman ke Biteship Sandbox untuk generate nomor resi (AWB)
   */
  static async createOrder(params: {
    order_id: number | string;
    order_number: string;
    origin_contact_name?: string;
    origin_contact_phone?: string;
    origin_address?: string;
    origin_postal_code?: string | number;
    recipient_name: string;
    recipient_phone: string;
    destination_address: string;
    destination_postal_code: string | number;
    destination_latitude?: number | null;
    destination_longitude?: number | null;
    courier_company?: string;
    courier_type?: string;
    items: Array<{ name: string; quantity: number; price: number; weight?: number }>;
  }): Promise<{
    biteship_order_id: string;
    tracking_number: string;
    status: string;
  }> {
    const apiKey = env.BITESHIP_API_KEY;
    const courierCompany = (params.courier_company || "jne").toLowerCase();
    const courierType = (params.courier_type || "reg").toLowerCase();

    if (apiKey) {
      try {
        const payload = {
          origin_contact_name: params.origin_contact_name || env.BITESHIP_ORIGIN_CONTACT_NAME || "NEXA Warehouse",
          origin_contact_phone: params.origin_contact_phone || env.BITESHIP_ORIGIN_CONTACT_PHONE || "081234567890",
          origin_address: params.origin_address || env.BITESHIP_ORIGIN_ADDRESS || "Jl. Veteran No. 88, Gresik",
          origin_postal_code: Number(params.origin_postal_code || env.BITESHIP_ORIGIN_POSTAL_CODE) || 61116,
          destination_contact_name: params.recipient_name,
          destination_contact_phone: params.recipient_phone,
          destination_address: params.destination_address,
          destination_postal_code: Number(params.destination_postal_code) || 61116,
          courier_company: courierCompany,
          courier_type: courierType,
          delivery_type: "later",
          delivery_date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
          delivery_time: "10:00",
          reference_id: String(params.order_number || params.order_id),
          items: params.items.map((it) => ({
            name: it.name,
            description: "Footwear / Apparel",
            value: Number(it.price) || 100000,
            quantity: Number(it.quantity) || 1,
            weight: Number(it.weight) || 1000,
          })),
        };

        const response = await axios.post(`${this.baseUrl}/orders`, payload, {
          headers: {
            Authorization: apiKey,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        });

        if (response.data?.success) {
          const biteshipOrder = response.data;
          const trackingNumber =
            biteshipOrder.courier?.waybill_id ||
            biteshipOrder.courier?.tracking_id ||
            `NX${courierCompany.toUpperCase()}${Date.now().toString().slice(-8)}`;

          return {
            biteship_order_id: biteshipOrder.id,
            tracking_number: trackingNumber,
            status: biteshipOrder.status || "allocated",
          };
        }
      } catch (err: any) {
        console.warn("Biteship createOrder warning, using simulated AWB:", err.response?.data?.message || err.message);
      }
    }

    // Fallback simulated AWB
    return {
      biteship_order_id: `biteship_sim_${Date.now()}`,
      tracking_number: `NX${courierCompany.toUpperCase()}${Date.now().toString().slice(-8)}`,
      status: "allocated",
    };
  }

  /**
   * Template HTML Label Pengiriman Standar Ekspedisi (Ukuran Thermal 100mm x 150mm)
   * Dilengkapi Barcode AWB, Informasi Pengirim, Penerima, dan Rincian Barang
   */
  static renderThermalLabelHtml(data: {
    tracking_number: string;
    courier_name: string;
    courier_service: string;
    order_number: string;
    order_date: string;
    sender_name: string;
    sender_phone: string;
    sender_address: string;
    recipient_name: string;
    recipient_phone: string;
    recipient_address: string;
    recipient_city: string;
    recipient_postal_code: string;
    items: Array<{ name: string; quantity: number; size?: string }>;
    total_amount: number;
    weight: number;
  }): string {
    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Resi Pengiriman - ${data.tracking_number}</title>
  <style>
    @page {
      size: 100mm 150mm;
      margin: 0;
    }
    body {
      margin: 0;
      padding: 10mm;
      font-family: 'Arial', sans-serif;
      font-size: 11px;
      line-height: 1.3;
      color: #000;
      background: #fff;
    }
    .ticket {
      border: 2px solid #000;
      padding: 8px;
      box-sizing: border-box;
      max-width: 90mm;
      margin: 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #000;
      padding-bottom: 6px;
      margin-bottom: 6px;
    }
    .courier-brand {
      font-size: 18px;
      font-weight: 900;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .service-badge {
      font-size: 12px;
      font-weight: bold;
      border: 2px solid #000;
      padding: 2px 6px;
      text-transform: uppercase;
    }
    .barcode-section {
      text-align: center;
      padding: 10px 0;
      border-bottom: 2px solid #000;
      margin-bottom: 8px;
    }
    .barcode-bars {
      display: inline-block;
      height: 42px;
      width: 100%;
      background: repeating-linear-gradient(
        90deg,
        #000,
        #000 2px,
        #fff 2px,
        #fff 4px,
        #000 4px,
        #000 7px,
        #fff 7px,
        #fff 9px,
        #000 9px,
        #000 13px,
        #fff 13px,
        #fff 15px
      );
    }
    .awb-text {
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 2px;
      margin-top: 4px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      border-bottom: 1px dashed #000;
      padding-bottom: 6px;
      margin-bottom: 6px;
    }
    .box-title {
      font-size: 9px;
      font-weight: bold;
      text-transform: uppercase;
      margin-bottom: 2px;
      color: #333;
    }
    .address-box {
      border-bottom: 2px solid #000;
      padding-bottom: 8px;
      margin-bottom: 8px;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9px;
      margin-top: 4px;
    }
    .items-table th, .items-table td {
      border: 1px solid #ccc;
      padding: 3px 5px;
      text-align: left;
    }
    .items-table th {
      background: #eee;
    }
    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 8px;
      font-size: 9px;
    }
    .print-button {
      display: block;
      margin: 15px auto;
      padding: 8px 20px;
      background: #000;
      color: #fff;
      font-weight: bold;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }
    @media print {
      .print-button {
        display: none;
      }
      body {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <button class="print-button" onclick="window.print()">🖨️ Cetak Label Thermal</button>

  <div class="ticket">
    <div class="header">
      <div class="courier-brand">${data.courier_name}</div>
      <div class="service-badge">${data.courier_service}</div>
    </div>

    <div class="barcode-section">
      <div class="barcode-bars"></div>
      <div class="awb-text">${data.tracking_number}</div>
      <div style="font-size: 9px; color: #555;">No. Pesanan: #${data.order_number}</div>
    </div>

    <div class="address-box">
      <div class="box-title">PENERIMA:</div>
      <div style="font-size: 13px; font-weight: bold;">${data.recipient_name}</div>
      <div style="font-weight: bold; margin-bottom: 3px;">${data.recipient_phone}</div>
      <div>${data.recipient_address}</div>
      <div style="font-weight: bold; margin-top: 2px;">${data.recipient_city}, ${data.recipient_postal_code}</div>
    </div>

    <div class="grid-2">
      <div>
        <div class="box-title">PENGIRIM:</div>
        <div style="font-weight: bold;">${data.sender_name}</div>
        <div>${data.sender_phone}</div>
        <div style="font-size: 9px;">${data.sender_address}</div>
      </div>
      <div>
        <div class="box-title">DETAIL PAKET:</div>
        <div>Berat: <strong>${data.weight} gr</strong></div>
        <div>Tanggal: ${data.order_date}</div>
        <div>Non-COD: LUNAS</div>
      </div>
    </div>

    <div>
      <div class="box-title" style="margin-top: 6px;">ISI PAKET:</div>
      <table class="items-table">
        <thead>
          <tr>
            <th>Produk</th>
            <th style="width: 30px; text-align: center;">Qty</th>
          </tr>
        </thead>
        <tbody>
          ${data.items
            .map(
              (it) => `<tr>
            <td>${it.name} ${it.size ? `(${it.size})` : ""}</td>
            <td style="text-align: center;">${it.quantity}</td>
          </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <div>NEXA STORE OFFICIAL</div>
      <div>Powered by Biteship Sandbox</div>
    </div>
  </div>
</body>
</html>`;
  }
}
