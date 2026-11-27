export type SalesRange = "weekly" | "monthly" | "yearly";
export type CategoryRange = "weekly" | "monthly" | "all";
export type TopProductsRange = "weekly" | "monthly" | "quarterly" | "all";

export interface DashboardQueryOptions {
  salesRange?: SalesRange;
  categoryRange?: CategoryRange;
  topRange?: TopProductsRange;
  orderStatus?: string;
  search?: string;
}

export interface SparklinePoint {
  val: number;
}

export interface VoucherRecord {
  id: number;
  code: string;
  description: string;
  discount_type: string;
  discount_label: string;
  discount_value: number;
  max_discount: number | null;
  min_purchase: number;
  quota: number | null;
  period_label: string;
  valid_until: Date | null;
  is_active: boolean;
  distribution_type?: string;
  target_user_id?: number | null;
  created_at: Date;
  used_count: number;
}

export interface CreateVoucherInput {
  code: string;
  desc?: string;
  type: string;
  discount: string;
  quota?: string | number | null;
  period?: string;
  min_purchase?: number;
  distribution_type?: string;
  target_user_id?: number | null;
}

export interface UpdateVoucherInput {
  code?: string;
  desc?: string;
  type?: string;
  discount?: string;
  quota?: string | number | null;
  period?: string;
  min_purchase?: number;
}

export interface StoreAddressRecord {
  id: number;
  store_name: string;
  contact_name: string;
  contact_phone: string;
  street_address: string;
  district: string | null;
  city: string;
  province: string;
  postal_code: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  is_primary: boolean;
  is_active: boolean;
  updated_at: Date;
}

export interface UpsertStoreAddressInput {
  store_name: string;
  contact_name: string;
  contact_phone: string;
  street_address: string;
  district?: string | null;
  city: string;
  province?: string;
  postal_code: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  is_primary?: boolean;
  is_active?: boolean;
}
