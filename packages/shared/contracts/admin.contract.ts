export type SalesRange = 'weekly' | 'monthly' | 'yearly';
export type CategoryRange = 'weekly' | 'monthly' | 'all';
export type TopProductsRange = 'weekly' | 'monthly' | 'quarterly' | 'all';

export interface DashboardQuery {
  salesRange?: SalesRange;
  categoryRange?: CategoryRange;
  topRange?: TopProductsRange;
  orderStatus?: string;
  search?: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface FeedbackQuery extends PaginationQuery {
  category?: string;
}

export interface CreateVoucherRequest {
  code: string;
  desc?: string;
  type?: string;
  discount?: string;
  min_purchase?: number;
  quota?: number | null;
  period?: string;
  distribution_type?: 'all_users' | 'manual_user';
  target_user_id?: number | null;
}

export type UpdateVoucherRequest = Partial<CreateVoucherRequest>;

export interface UpsertStoreAddressRequest {
  store_name: string;
  street_address: string;
  city: string;
  postal_code: string;
  contact_name: string;
  contact_phone: string;
  is_active?: boolean;
  is_primary?: boolean;
}

export interface VoucherResponse {
  id: number;
  code: string;
  desc: string | null;
  type: string;
  discount: string;
  discountValue: number;
  minPurchase: number;
  quota: number | null;
  usedCount: number;
  used: string;
  progress: number;
  period: string;
  active: boolean;
  distributionType: string;
  targetUserId: number | null;
  createdAt: Date | string;
}
