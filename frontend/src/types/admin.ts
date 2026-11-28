import type React from 'react';

export type SalesRange = 'weekly' | 'monthly' | 'yearly';
export type CategoryRange = 'weekly' | 'monthly' | 'all';
export type TopProductsRange = 'weekly' | 'monthly' | 'quarterly' | 'all';

export interface SparklinePoint {
  val: number;
}

export interface DashboardStatsData {
  totalRevenue: number;
  revenueGrowth: number;
  revenueSparkline: SparklinePoint[];
  totalOrders: number;
  ordersGrowth: number;
  ordersSparkline: SparklinePoint[];
  totalProducts: number;
  totalCategories: number;
  lowStockCount: number;
  productsGrowth: number;
  productsSparkline: SparklinePoint[];
  activeCustomers: number;
  customersGrowth: number;
  customersSparkline: SparklinePoint[];
  statusBreakdown: Record<string, number>;
  totalUnitsSold?: number;
  unitsSoldGrowth?: number;
  unitsSoldSparkline?: SparklinePoint[];
  totalNetStoreRevenue?: number;
  netRevenueGrowth?: number;
  netRevenueSparkline?: SparklinePoint[];
  totalGrossSales?: number;
  grossSalesGrowth?: number;
  grossSalesSparkline?: SparklinePoint[];
  totalPromoExpense?: number;
  promoExpenseGrowth?: number;
  promoExpenseSparkline?: SparklinePoint[];
  totalCourierObligation?: number;
  courierGrowth?: number;
  courierSparkline?: SparklinePoint[];
}

export interface SalesSeriesPoint {
  label: string;
  sales: number;
  orders: number;
}

export interface SalesChartData {
  range: SalesRange;
  totalSales: number;
  growthPercent: number;
  peak: SalesSeriesPoint;
  series: SalesSeriesPoint[];
}

export interface CategorySalesItem {
  categoryId: number;
  category: string;
  label: string;
  revenue: number;
  units: number;
  value: number;
  percentage: number;
  color: string;
}

export interface CategorySalesData {
  range: CategoryRange;
  totalUnitsSold: number;
  totalRevenue: number;
  growthPercent: number;
  allTimeSalesCount: number;
  categories: CategorySalesItem[];
}

export interface TopProductItem {
  id: number;
  name: string;
  sku: string;
  price: number;
  img_url: string;
  soldCount: number;
}

export interface RecentOrderItem {
  id: number;
  order_number: string;
  created_at: string;
  status: string;
  total_amount: number;
  customer_name: string;
  customer_email: string;
  items_count: number;
  primary_product: {
    id: number;
    name: string;
    img_url: string;
  } | null;
}

export interface AdminCredentialUser {
  id: number;
  name: string;
  email: string;
  avatar_url?: string | null;
  is_two_factor_enabled: boolean;
  created_at: string;
}

export interface SecuritySummaryData {
  verificationRate: number;
  totalAuditLogs: number;
  admins: AdminCredentialUser[];
}

export interface AuditLogEntry {
  id: number | string;
  created_at: string;
  actor: string;
  action: string;
  method: string;
  target: string;
  status_code: number;
  ip_address: string;
}

export interface AdminNotificationItem {
  id: string;
  type: 'order' | 'stock' | 'security';
  title: string;
  description: string;
  created_at: string;
}

export interface AdminGlobalSearchResults {
  query: string;
  products: { id: number; name: string; sku: string; price: number; img_url: string }[];
  orders: { id: number; order_number: string; status: string; total_amount: number; created_at: string }[];
  users: { id: number; name: string; email: string; role: string }[];
}

export interface AdminDashboardPayload {
  generatedAt: string;
  stats: DashboardStatsData;
  salesChart: SalesChartData;
  categorySales: CategorySalesData;
  topProducts: {
    range: TopProductsRange;
    items: TopProductItem[];
  };
  recentOrders: RecentOrderItem[];
  securitySummary: SecuritySummaryData;
  auditLogs: AuditLogEntry[];
  notifications: AdminNotificationItem[];
  searchResults: AdminGlobalSearchResults | null;
}

export interface StoreAddressData {
  id?: number;
  store_name: string;
  contact_name: string;
  contact_phone: string;
  street_address: string;
  district?: string | null;
  city: string;
  province: string;
  postal_code: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  is_primary?: boolean;
  is_active?: boolean;
  updated_at?: string;
}

export interface StoreAddressResponse {
  is_configured: boolean;
  address: StoreAddressData | null;
  addresses: StoreAddressData[];
  branch?: StoreAddressData;
}

export interface CustomerItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
  city: string;
  street_address: string;
  province: string;
  postal_code: string;
  total_orders: number;
  total_spent: number;
  last_order_at: string | null;
  created_at: string;
}

export interface FeedbackItem {
  id: number;
  user_id: number | null;
  user_name: string;
  user_email: string;
  user_avatar: string | null;
  rating: number;
  category: string;
  message: string;
  created_at: string;
}

export interface AdminOrderTableRowProps {
  order: any;
  rowNumber?: number;
  onOpenStatusModal: (order: any) => void;
  onOpenShippingModal?: (order: any) => void;
  onOpenFinanceModal?: (order: any) => void;
  onQuickStatusChange?: (orderId: number, status: string) => void;
}

export interface AdminOrderShippingModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  form: { courier: string; tracking_number: string; shipping_status: string };
  setForm: React.Dispatch<React.SetStateAction<{ courier: string; tracking_number: string; shipping_status: string }>>;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export interface AdminOrderStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}
