import type { Product } from './product';
import type { Address } from './address';

export interface OrderItem {
  id?: number | string;
  order_id?: number | string;
  product_id: number | string;
  quantity: number;
  price: number;
  Product?: Product;
}

export interface Order {
  id: number | string;
  user_id?: number | string;
  total_price: number;
  shipping_cost?: number;
  status: string; // 'pending', 'paid', 'shipped', 'completed', 'cancelled'
  shipping_address?: string | Address;
  courier?: string;
  created_at?: string;
  items?: OrderItem[];
  Payment?: {
    id?: number | string;
    payment_method?: string;
    status?: string;
    amount?: number;
  };
}

export interface OrderPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface OrderStatusCounts {
  ALL: number;
  PENDING: number;
  PROCESSING: number;
  SHIPPED: number;
  COMPLETED: number;
  CANCELLED: number;
}

export interface OrderHistoryResult {
  orders: Order[];
  pagination: OrderPagination;
  counts: OrderStatusCounts;
}

export interface OrderCardItemProps {
  order: any;
  onViewDetail: (orderId: string | number) => void;
  onCompleteOrder: (orderId: string | number) => void;
  onCancel: (orderId: string | number) => void;
  onReviewOrder?: (order: any) => void;
}

export interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  onReviewOrder?: (order: any) => void;
}
