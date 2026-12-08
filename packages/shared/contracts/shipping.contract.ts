export type ShippingStatus =
  | 'pending'
  | 'in_transit'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed';

export interface UpdateShippingRequest {
  courier: string;
  tracking_number: string;
  shipping_status: string;
}
