export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'packing'
  | 'shipped'
  | 'completed'
  | 'cancel';

export interface CreateOrderRequest {
  address_id: number;
  shipping_cost: number;
  voucher_code?: string | null;
  shipping_voucher_code?: string | null;
  use_points?: boolean;
}

export interface UserOrderQuery {
  page?: number;
  limit?: number;
  status?: string;
}

export interface AdminOrderQuery extends UserOrderQuery {
  search?: string;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export interface ValidatePromoRequest {
  product_voucher_code?: string | null;
  shipping_voucher_code?: string | null;
  shipping_cost?: number;
  use_points?: boolean;
}
