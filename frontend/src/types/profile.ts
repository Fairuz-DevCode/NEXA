import type React from 'react';
import type { Address, AddressFormData } from './address';
import type { ProfileTabType } from '../modules/user/constants/sidebarNavConstants';

// ==========================================
// 1. ADDRESSES
// ==========================================
export interface AddressCardProps {
  address: Address;
  isDefault: boolean;
  onSetDefault: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export interface AddressesEmptyStateProps {
  onAddAddress: () => void;
}

export interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: AddressFormData;
  setForm: React.Dispatch<React.SetStateAction<AddressFormData>>;
  onSubmit: (e: React.FormEvent) => void;
  isEditing?: boolean;
}

export interface AddressContactModalProps {
  label: string;
  recipientName?: string;
  phone: string;
  onLabelChange: (val: string) => void;
  onRecipientNameChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
}

export interface AddressLocationModalProps {
  province?: string;
  city: string;
  district?: string;
  postalCode: string;
  streetAddress: string;
  courierNotes?: string;
  isDefault?: boolean;
  onProvinceChange: (val: string) => void;
  onCityChange: (val: string) => void;
  onDistrictChange: (val: string) => void;
  onPostalCodeChange: (val: string) => void;
  onStreetAddressChange: (val: string) => void;
  onCourierNotesChange: (val: string) => void;
  onIsDefaultChange: (checked: boolean) => void;
}

export interface AddressMapModalProps {
  latitude?: number | string | null;
  longitude?: number | string | null;
  mapError: string | null;
  onOpenMapPicker: () => void;
}

// ==========================================
// 2. FEEDBACK
// ==========================================
export interface FeedbackPayload {
  category: string;
  rating: number;
  message: string;
}

// ==========================================
// 3. MODALS
// ==========================================
export interface Setup2FaModalProps {
  isOpen: boolean;
  onClose: () => void;
  qrData: { qrCode: string; manualKey: string } | null;
  verificationCode: string;
  onVerificationCodeChange: (code: string) => void;
  loading2Fa: boolean;
  error2Fa: string;
  copiedKey: boolean;
  onCopyKey: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export interface Disable2FaModalProps {
  isOpen: boolean;
  onClose: () => void;
  disableCode: string;
  onDisableCodeChange: (code: string) => void;
  loading2Fa: boolean;
  error2Fa: string;
  onSubmit: (e: React.FormEvent) => void;
}

export interface LogoutConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  displayName: string;
  loggingOut: boolean;
  onConfirm: () => void;
}

export interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasPassword?: boolean;
  loading: boolean;
  error: string;
  onConfirm: (payload: { currentPassword?: string; confirmText?: string }) => void;
}

// ==========================================
// 4. NAVIGATION
// ==========================================
export interface SidebarNavProps {
  displayName: string;
  displayEmail: string;
  avatarUrl?: string | null;
  uploadingAvatar?: boolean;
  activeTab: string;
  activeOrdersCount?: number;
  wishlistCount?: number;
  onSelectTab: (tab: any) => void;
  onUploadAvatar?: (file: File) => void;
  onOpenLogoutModal: () => void;
}
export type ProfileSidebarNavProps = SidebarNavProps;

export interface NavUserCardProps {
  displayName: string;
  displayEmail: string;
  avatarUrl?: string | null;
  uploadingAvatar?: boolean;
  onUploadAvatar?: (file: File) => void;
}

export interface NavMenuListProps {
  activeTab: string;
  activeOrdersCount: number;
  wishlistCount: number;
  onSelectTab: (tab: ProfileTabType) => void;
}

// ==========================================
// 5. ORDERS
// ==========================================
export type OrderStatusCounts = Record<string, number>;

export interface OrdersEmptyStateProps {
  filterStatus: string;
}

export interface OrdersPaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

export interface OrderCardItemProps {
  order: any;
  onViewDetail: (orderId: string | number) => void;
  onCompleteOrder: (orderId: string | number) => void;
  onCancel: (orderId: string | number) => void;
  onReviewOrder?: (order: any) => void;
}

export interface OrderCardHeaderProps {
  orderNumber: string;
  orderDate: string;
  status: string;
  hasItems: boolean;
}

export interface OrderItemRowProps {
  item: any;
}

export interface OrderCardProductsListProps {
  items: any[];
}

export interface OrderCardFooterProps {
  orderId: string | number;
  totalAmount: number;
  status: string;
  hasItems: boolean;
  order: any;
  onViewDetail: (id: string | number) => void;
  onCompleteOrder: (id: string | number) => void;
  onCancel?: (id: string | number) => void;
  onReviewOrder?: (order: any) => void;
}

export interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  onReviewOrder?: (order: any) => void;
}

export interface OrderReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
}

// ==========================================
// 6. PERSONAL INFO
// ==========================================
export interface BasicInfoFieldsProps {
  firstName: string;
  lastName: string;
  displayEmail: string;
  phone: string;
  phoneError: string | null;
  birthDate: string;
  gender: 'male' | 'female' | '' | string;
  onFirstNameChange: (val: string) => void;
  onLastNameChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onBirthDateChange: (val: string) => void;
  onGenderChange: (val: any) => void;
}

export interface StylePreferencesProps {
  preferredShoeSize: string;
  preferredClothingSize: string;
  preferredStyle: string;
  onPreferredShoeSizeChange: (val: string) => void;
  onPreferredClothingSizeChange: (val: string) => void;
  onPreferredStyleChange: (val: string) => void;
}

// ==========================================
// 7. SECURITY
// ==========================================
export interface ChangePasswordFormProps {
  passwordForm: { oldPassword?: string; newPassword?: string };
  passwordSaving: boolean;
  onPasswordFormChange: (field: string, val: string) => void;
  onChangePassword: (e: React.FormEvent) => void;
}

export interface DataPrivacyCardProps {
  exportingData?: boolean;
  onExportData?: () => void;
  onOpenDeleteAccountModal?: () => void;
}

export interface SessionsCardProps {
  sessionsInfo?: { activeCount?: number; httpOnlyCookieActive?: boolean };
  loggingOutAll?: boolean;
  onLogoutAllSessions?: () => void;
}

export interface TwoFactorCardProps {
  twoFactorEnabled: boolean;
  loading2Fa: boolean;
  onStart2FaSetup: () => void;
  onOpenDisable2Fa: () => void;
}

// ==========================================
// 8. VOUCHERS & LOYALTY
// ==========================================
export interface AvailableVoucher {
  code: string;
  title: string;
  description: string;
  discountType?: string;
  discountLabel: string;
  discountValue?: number;
  maxDiscount?: number | null;
  minPurchase: number;
  quota?: number | null;
  usedCount?: number;
  validUntil?: string | null;
  periodLabel?: string | null;
  active: boolean;
}

export interface VoucherUsageItem {
  id: number;
  order_number: string;
  voucher_code?: string | null;
  shipping_voucher_code?: string | null;
  discount_amount?: number;
  points_used?: number;
  points_discount?: number;
  created_at: string;
  status: string;
}

export interface UserVouchersData {
  loyaltyPoints: number;
  tier: string;
  totalSpent: number;
  availableVouchers: AvailableVoucher[];
  usageHistory: VoucherUsageItem[];
}

export interface MembershipPassCardProps {
  loyaltyPoints: number;
}

export interface VoucherTicketCardProps {
  voucher: any;
  isCopied: boolean;
  onCopy: (code: string) => void;
}

export interface VoucherUsageHistoryProps {
  historyList: any[];
}

// ==========================================
// 9. WISHLIST
// ==========================================
export interface WishlistItem {
  id: number;
  product_id: number;
  name: string;
  slug: string;
  price: number;
  img_url: string;
  category_name?: string;
}

export interface WishlistCardItemProps {
  item: any;
  onRemove: (productId: number | string) => void;
}
