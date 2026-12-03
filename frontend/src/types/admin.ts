import type React from 'react';
import type { Product, Category } from './product';
import type { VoucherItem as AdminVoucherItem } from '../modules/admin/constants';

// ============================================================================
// 1. DATA ENTITIES & MODELS (DASHBOARD, SECURITY, STORE, CUSTOMER)
// ============================================================================

export type SalesRange = 'weekly' | 'monthly' | 'yearly';
export type CategoryRange = 'weekly' | 'monthly' | 'all';
export type TopProductsRange = 'weekly' | 'monthly' | 'quarterly' | 'all';

export interface SparklinePoint {
  val: number;
}

export interface DashboardStatsData {
  totalRevenue: number;
  revenueGrowth: number;
  revenueChange?: number;
  revenueSparkline: SparklinePoint[];
  totalOrders: number;
  ordersGrowth: number;
  ordersChange?: number;
  ordersSparkline: SparklinePoint[];
  totalProducts: number;
  totalCategories: number;
  lowStockCount: number;
  productsGrowth: number;
  productsChange?: number;
  productsSparkline: SparklinePoint[];
  activeCustomers: number;
  customersGrowth: number;
  customersChange?: number;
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
  promoExpense?: number;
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
  adminAccounts?: AdminCredentialUser[];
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

export type { AdminVoucherItem };

// ============================================================================
// 2. SHARED COMPONENTS PROPS
// ============================================================================

export interface AdminQuickNavItemData {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface AdminQuickNavItemProps {
  item: AdminQuickNavItemData;
  isActive: boolean;
  onClick: () => void;
}

export interface AdminPaginationInfoProps {
  from: number;
  to: number;
  totalItems: number;
  label?: string;
}

export interface AdminPaginationNavButtonProps {
  direction: 'prev' | 'next';
  disabled: boolean;
  onClick: () => void;
  label: string;
}

export interface AdminPaginationPageButtonProps {
  page: number | string;
  isActive?: boolean;
  onClick?: () => void;
}

export interface AdminPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  label?: string;
}

// ============================================================================
// 3. DASHBOARD FEATURE PROPS
// ============================================================================

// --- AdminGlobalHeader ---
export interface AdminHeaderSearchResult {
  query: string;
  products: Array<{ id: number; name: string; sku: string }>;
  orders: Array<{ id: number; order_number: string; status: string }>;
  users: Array<{ id: number; name: string; email: string }>;
}

export interface AdminHeaderNotificationItem {
  id: string;
  type: 'order' | 'stock' | 'security';
  title: string;
  description: string;
  created_at?: string;
}

export interface AdminGlobalHeaderProps {
  searchQuery?: string;
  setSearchQuery?: (val: string) => void;
  searchResults?: AdminHeaderSearchResult | null;
  notifications?: AdminHeaderNotificationItem[];
  onRefresh?: () => void;
  refreshing?: boolean;
  isNotifOpen?: boolean;
  setIsNotifOpen?: (val: boolean) => void;
}

export interface SearchDropdownProps {
  searchQuery: string;
  searchResults: AdminHeaderSearchResult;
  setSearchQuery: (val: string) => void;
  navigate: (path: string) => void;
}

export interface NotificationPopoverProps {
  notifications: AdminHeaderNotificationItem[];
  onClose: () => void;
  navigate: (path: string) => void;
}

// --- DashboardAuditLogs ---
export interface AdminCredentialCardProps {
  admin: AdminCredentialUser;
}

export interface AuditLogRowProps {
  log: AuditLogEntry;
}

export interface DashboardAuditLogsProps {
  initialLogs?: AuditLogEntry[];
  logs?: AuditLogEntry[];
  page?: number;
  limit?: number;
  totalLogs?: number;
  totalPages?: number;
  downloading?: boolean;
  onPageChange?: (page: number) => void;
  onDownloadLogs?: () => void;
  securitySummary: SecuritySummaryData;
}

// --- DashboardRecentAndTop ---
export interface TopProductCardProps {
  product: TopProductItem;
}

export interface RecentOrderRowProps {
  order: RecentOrderItem;
}

export interface DashboardRecentAndTopProps {
  topProducts: TopProductItem[];
  topRange: TopProductsRange;
  onTopRangeChange: (range: TopProductsRange) => void;
  recentOrders: RecentOrderItem[];
  orderStatus: string;
  onOrderStatusChange: (status: string) => void;
  onViewAllProducts: () => void;
  onViewAllOrders: () => void;
}

// --- DashboardSalesCharts ---
export interface DashboardSalesChartsProps {
  salesChart: SalesChartData;
  salesRange: SalesRange;
  onSalesRangeChange: (range: SalesRange) => void;
  categorySales: CategorySalesData;
  categoryRange: CategoryRange;
  onCategoryRangeChange: (range: CategoryRange) => void;
}

export interface RangeSelectProps<T extends string = string> {
  value: T;
  options: { value: string; label: string }[];
  onChange: (val: T) => void;
}

export interface GrowthBadgeProps {
  percent: number;
}

export interface CategoryLegendItemProps {
  color: string;
  label: string;
  units: number;
}

// --- DashboardStatCards ---
export interface StatCardItemProps {
  title: string;
  amount: string;
  sparklineData: SparklinePoint[];
  sparklineConfig: any;
  sparklineColor: string;
  gradientId: string;
  changePercent: number;
  changePositive: boolean;
  changeLabel?: string;
  subText: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  cardBg?: string;
  isDark?: boolean;
  actionText?: string;
  onAction?: () => void;
}

export interface DashboardStatCardsProps {
  stats: DashboardStatsData;
  onNavigateToCustomers?: () => void;
  onNavigateToOrders?: (subTab?: 'logistics' | 'finance') => void;
  onNavigateToProducts?: () => void;
}

// --- StoreBranchesTab ---
export type BranchFilter = 'Semua' | 'Utama' | 'Aktif';

export interface StoreBranchesTabProps {
  defaultContactName?: string;
  defaultContactPhone?: string;
}

export interface BranchStatusBadgeProps {
  is_primary: boolean;
  is_active: boolean;
}

export interface BranchLocationPinProps {
  latitude: number | null;
  longitude: number | null;
}

export interface BranchCardProps {
  branch: StoreAddressData;
  onEdit: (b: StoreAddressData) => void;
  onToggle: (id: number) => void;
  onDelete: (id: number, name: string) => void;
  onSetPrimary: (id: number) => void;
}

export interface BranchFormProps {
  form: StoreAddressData;
  setForm: React.Dispatch<React.SetStateAction<StoreAddressData>>;
  saving: boolean;
  formError: string | null;
  editingBranchId: number | null;
  onOpenMap: () => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

// ============================================================================
// 4. PRODUCT FEATURE PROPS
// ============================================================================

export interface ProductVariantRowProps {
  variant: { size: string; stock: number };
  index: number;
  isRemovable: boolean;
  onChange: (index: number, field: string, value: any) => void;
  onRemove: (index: number) => void;
}

export interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingId: number | string | null;
  form: {
    category_id: string;
    name: string;
    price: string;
    gender: string;
    sku: string;
    slug: string;
    description: string;
    img_url: string;
    variants: { size: string; stock: number }[];
  };
  setForm: React.Dispatch<React.SetStateAction<any>>;
  categories: Category[];
  setSelectedFile: (file: File | null) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onVariantChange: (index: number, field: string, value: any) => void;
  onAddVariantRow: () => void;
  onRemoveVariantRow: (index: number) => void;
}

export interface ProductTableRowProps {
  product: Product;
  rowNumber: number;
  onOpenEdit: (product: Product) => void;
  onDelete: (id: string | number) => void;
}

export interface ProductTableToolbarProps {
  totalItems: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenAdd: () => void;
}

export interface ProductCategoryFilterTabsProps {
  categories: readonly string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  totalItems: number;
}

export interface ProductTableProps {
  filteredProducts: Product[];
  totalItems: number;
  totalPages: number;
  page: number;
  limit: number;
  searchQuery: string;
  selectedCategoryFilter: string;
  onSearchChange: (value: string) => void;
  onSelectCategoryFilter: (category: string) => void;
  onOpenAdd: () => void;
  onOpenEdit: (product: Product) => void;
  onDelete: (id: string | number) => void;
  onPageChange: (page: number) => void;
}

// ============================================================================
// 5. ORDER FEATURE PROPS
// ============================================================================

export interface AdminOrderStatusBadgeProps {
  status: string;
}

export interface OrderItemCellProps {
  items: any[];
  isCancelled: boolean;
  mode: 'name' | 'qty' | 'size';
}

export interface QuickActionApproveProps {
  order: any;
  isCancelled: boolean;
  onQuickStatusChange?: (id: number, status: string) => void;
}

export interface QuickActionCancelProps {
  order: any;
  onQuickStatusChange?: (id: number, status: string) => void;
}

export interface AdminOrderTableRowProps {
  order: any;
  rowNumber?: number;
  onOpenStatusModal: (order: any) => void;
  onOpenShippingModal?: (order: any) => void;
  onOpenFinanceModal?: (order: any) => void;
  onQuickStatusChange?: (orderId: number, status: string) => void;
}

export interface FinanceTotals {
  grossSales: number;
  promoExpense: number;
  cashInflow: number;
  courierTotal: number;
  netRevenue: number;
}

export interface AdminOrderFinanceSummaryProps {
  totals: FinanceTotals;
}

export interface AdminOrderFinanceRowProps {
  order: any;
  rowNumber: number;
  onOpenFinanceModal: (order: any) => void;
}

export interface AdminOrderFinanceTableProps {
  orders: any[];
  page: number;
  limit: number;
  onOpenFinanceModal: (order: any) => void;
}

export interface FinanceRowProps {
  label: string;
  value: string;
  className?: string;
}

export interface FinanceCardProps {
  label: string;
  amount: string;
  note: string;
  colorClass: string;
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

export interface AdminOrderFinanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
}

// ============================================================================
// 6. PELANGGAN (CUSTOMER & FEEDBACK) FEATURE PROPS
// ============================================================================

export interface CustomerKpiCardsProps {
  totalRegistered: number;
  activeCount: number;
  totalSpent: number;
}

export interface CustomerTableRowProps {
  customer: CustomerItem;
  rowNumber: number;
}

export interface CustomerTableProps {
  customers: CustomerItem[];
  custPage: number;
  custLimit: number;
  custTotal: number;
  custTotalPages: number;
  onPageChange: (page: number) => void;
}

export interface FeedbackKpiCardsProps {
  averageRating: string;
  totalFeedback: number;
  topCategory: string;
}

export interface FeedbackCardItemProps {
  item: FeedbackItem;
}

export interface FeedbackSectionProps {
  feedbacks: FeedbackItem[];
  feedPage: number;
  feedLimit: number;
  feedTotal: number;
  feedTotalPages: number;
  feedbackStats: { totalFeedback: number; averageRating: string };
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onPageChange: (page: number) => void;
}

// ============================================================================
// 7. VOUCHER & REWARDS FEATURE PROPS
// ============================================================================

export interface VoucherTableRowProps {
  voucher: AdminVoucherItem;
  rowNumber: number;
  onToggleStatus: (id: number) => void;
  onOpenEdit: (voucher: AdminVoucherItem) => void;
  onDelete: (id: number, code: string) => void;
}

export interface VoucherFilterTabsProps {
  filterStatus: 'Semua' | 'Aktif' | 'Nonaktif';
  onFilterStatusChange: (status: 'Semua' | 'Aktif' | 'Nonaktif') => void;
  tabs: readonly ('Semua' | 'Aktif' | 'Nonaktif')[];
}

export interface VoucherTableErrorStateProps {
  error: string;
  onRetry: () => void;
  colSpan: number;
}

export interface VoucherTableProps {
  displayedVouchers: AdminVoucherItem[];
  filterStatus: 'Semua' | 'Aktif' | 'Nonaktif';
  onFilterStatusChange: (status: 'Semua' | 'Aktif' | 'Nonaktif') => void;
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  error: string | null;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onToggleStatus: (id: number) => void;
  onOpenEdit: (voucher: AdminVoucherItem) => void;
  onDelete: (id: number, code: string) => void;
}

export interface VoucherInputFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  uppercase?: boolean;
  min?: string;
}

export interface VoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingVoucherId: number | null;
  voucherForm: {
    code: string;
    desc: string;
    type: string;
    discount: string;
    quota: string;
    period: string;
  };
  setVoucherForm: React.Dispatch<React.SetStateAction<any>>;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export interface RewardCustomerRowProps {
  customer: CustomerItem;
  rowNumber: number;
  onOpenRewardModal: (c: CustomerItem) => void;
}

export interface VoucherRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCustomer: CustomerItem | null;
  rewardCode: string;
  setRewardCode: (code: string) => void;
  rewardDesc: string;
  setRewardDesc: (desc: string) => void;
  rewardDiscountAmount: number;
  setRewardDiscountAmount: (amount: number) => void;
  rewardMinPurchase: number;
  setRewardMinPurchase: (min: number) => void;
  rewardPeriod: string;
  setRewardPeriod: (period: string) => void;
  submittingReward: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export interface MemberRewardsSectionProps {
  customers: CustomerItem[];
  custLoading: boolean;
  custPage: number;
  custLimit: number;
  custTotal: number;
  custTotalPages: number;
  onPageChange: (page: number) => void;
  rewardModalOpen: boolean;
  onCloseRewardModal: () => void;
  selectedCustomer: CustomerItem | null;
  rewardCode: string;
  setRewardCode: (code: string) => void;
  rewardDesc: string;
  setRewardDesc: (desc: string) => void;
  rewardDiscountAmount: number;
  setRewardDiscountAmount: (amount: number) => void;
  rewardMinPurchase: number;
  setRewardMinPurchase: (min: number) => void;
  rewardPeriod: string;
  setRewardPeriod: (period: string) => void;
  submittingReward: boolean;
  onOpenRewardModal: (c: CustomerItem) => void;
  onSubmitReward: (e: React.FormEvent) => void;
}
