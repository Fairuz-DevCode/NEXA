import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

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

export interface BiteshipItem {
  name: string;
  value: number;
  quantity: number;
  weight: number;
}

@Injectable()
export class BiteshipService {
  private readonly logger = new Logger(BiteshipService.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly couriers: string;
  private readonly requestTimeoutMs: number;
  private readonly deliveryType: string;
  private readonly deliveryTime: string;
  private readonly deliveryLeadDays: number;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.getOrThrow<string>('biteship.baseUrl');
    this.apiKey = this.config.getOrThrow<string>('biteship.apiKey');
    this.couriers = this.config.getOrThrow<string>('biteship.couriers');
    this.requestTimeoutMs = this.config.getOrThrow<number>(
      'biteship.requestTimeoutMs',
    );
    this.deliveryType = this.config.getOrThrow<string>('biteship.deliveryType');
    this.deliveryTime = this.config.getOrThrow<string>('biteship.deliveryTime');
    this.deliveryLeadDays = this.config.getOrThrow<number>(
      'biteship.deliveryLeadDays',
    );
  }

  async calculateRates(params: {
    originPostalCode?: string | number | null;
    destinationPostalCode?: string | number | null;
    originLatitude?: number | null;
    originLongitude?: number | null;
    destinationLatitude?: number | null;
    destinationLongitude?: number | null;
    items?: BiteshipItem[];
  }): Promise<BiteshipRateOption[]> {
    if (!params.items?.length || params.destinationPostalCode == null) {
      throw new Error('Shipping destination and items are required');
    }
    const items = params.items.map((item) => ({
      name: item.name,
      description: item.name,
      value: item.value,
      quantity: item.quantity,
      weight: item.weight,
    }));

    try {
      const payload: Record<string, unknown> = {
        origin_postal_code: Number(
          params.originPostalCode ??
            this.config.getOrThrow('biteship.origin.postalCode'),
        ),
        destination_postal_code: Number(params.destinationPostalCode),
        couriers: this.couriers,
        items,
      };
      if (
        Number.isFinite(params.originLatitude) &&
        Number.isFinite(params.originLongitude)
      ) {
        payload.origin_latitude = params.originLatitude;
        payload.origin_longitude = params.originLongitude;
      }
      if (
        Number.isFinite(params.destinationLatitude) &&
        Number.isFinite(params.destinationLongitude)
      ) {
        payload.destination_latitude = params.destinationLatitude;
        payload.destination_longitude = params.destinationLongitude;
      }

      const response = await this.request<{
        success?: boolean;
        pricing?: Record<string, unknown>[];
      }>('/rates/couriers', payload);
      if (!response.success || !Array.isArray(response.pricing))
        throw new Error('Biteship returned no pricing');
      return response.pricing.map((price) => ({
        courier_code: String(price.company ?? price.courier_code),
        courier_name: String(price.courier_name),
        service_code: String(price.courier_service_code),
        service_name: String(price.courier_service_name),
        full_name: `${price.courier_name} ${price.courier_service_name} (${price.duration})`,
        price: Number(price.price ?? price.shipping_fee),
        duration: String(price.duration),
        description: String(price.description),
        shipping_type: String(price.shipping_type),
      }));
    } catch (error) {
      this.logger.error(
        `Biteship rates request failed: ${(error as Error).message}`,
      );
      throw error;
    }
  }

  async createOrder(params: {
    orderNumber: string;
    recipientName: string;
    recipientPhone: string;
    destinationAddress: string;
    destinationPostalCode: string | number;
    courierCompany?: string;
    courierType?: string;
    items: Array<{
      name: string;
      quantity: number;
      price: number;
      weight?: number;
    }>;
  }): Promise<{
    biteshipOrderId: string;
    trackingNumber: string;
    status: string;
  }> {
    const courierCompany = params.courierCompany?.toLowerCase();
    const courierType = params.courierType?.toLowerCase();
    if (!courierCompany || !courierType)
      throw new Error('Courier company and type are required');
    try {
      const response = await this.request<Record<string, any>>('/orders', {
        origin_contact_name: this.config.getOrThrow(
          'biteship.origin.contactName',
        ),
        origin_contact_phone: this.config.getOrThrow(
          'biteship.origin.contactPhone',
        ),
        origin_address: this.config.getOrThrow('biteship.origin.address'),
        origin_postal_code: Number(
          this.config.getOrThrow('biteship.origin.postalCode'),
        ),
        destination_contact_name: params.recipientName,
        destination_contact_phone: params.recipientPhone,
        destination_address: params.destinationAddress,
        destination_postal_code: Number(params.destinationPostalCode),
        courier_company: courierCompany,
        courier_type: courierType,
        delivery_type: this.deliveryType,
        delivery_date: new Date(Date.now() + this.deliveryLeadDays * 86400000)
          .toISOString()
          .split('T')[0],
        delivery_time: this.deliveryTime,
        reference_id: params.orderNumber,
        items: params.items.map((item) => ({
          name: item.name,
          description: item.name,
          value: item.price,
          quantity: item.quantity,
          weight: item.weight,
        })),
      });
      const trackingNumber =
        response.courier?.waybill_id ?? response.courier?.tracking_id;
      if (!response.id || !trackingNumber || !response.status)
        throw new Error('Biteship returned incomplete order data');
      return {
        biteshipOrderId: String(response.id),
        trackingNumber,
        status: String(response.status),
      };
    } catch (error) {
      this.logger.error(
        `Biteship order request failed: ${(error as Error).message}`,
      );
      throw error;
    }
  }

  private async request<T>(
    endpoint: string,
    body: Record<string, unknown>,
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: this.apiKey as string,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(this.requestTimeoutMs),
    });
    if (!response.ok)
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    return (await response.json()) as T;
  }
}
