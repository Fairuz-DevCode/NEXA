export interface UpdateShippingDTO {
  courier: string;
  tracking_number: string;
  shipping_status: string;
}

export interface CalculateShippingDTO {
  destination_city?: string;
  address_id?: number | string;
  destination_latitude?: number | null;
  destination_longitude?: number | null;
  destination_postal_code?: string | number | null;
  weight?: number;
  courier?: string;
  items?: Array<{ name: string; value: number; quantity: number; weight: number }>;
}

export interface ShippingResponse {
  order_id: number;
  courier: string | null;
  tracking_number: string | null;
  shipping_status: string;
  shipped_at?: Date | string | null;
  delivered_at?: Date | string | null;
}
