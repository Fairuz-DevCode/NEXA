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

export interface BiteshipCalculateRatesDto {
  originPostalCode?: string | number | null;
  destinationPostalCode?: string | number | null;
  originLatitude?: number | null;
  originLongitude?: number | null;
  destinationLatitude?: number | null;
  destinationLongitude?: number | null;
  items?: BiteshipItem[];
}

export interface BiteshipCreateOrderItemDto {
  name: string;
  quantity: number;
  price: number;
  weight?: number;
}

export interface BiteshipCreateOrderDto {
  orderNumber: string;
  recipientName: string;
  recipientPhone: string;
  destinationAddress: string;
  destinationPostalCode: string | number;
  courierCompany?: string;
  courierType?: string;
  items: BiteshipCreateOrderItemDto[];
}

export interface BiteshipCreateOrderResultDto {
  biteshipOrderId: string;
  trackingNumber: string;
  status: string;
}
