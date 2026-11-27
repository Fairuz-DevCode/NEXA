import type React from 'react';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';

// ==========================================
// 1. USER & ADDRESS TYPES
// ==========================================

export interface NotificationPreferences {
  orderEmail: boolean;
  orderWhatsapp: boolean;
  promoEmail: boolean;
  promoWhatsapp: boolean;
}

export interface User {
  id: number | string;
  name?: string;
  username?: string;
  email: string;
  role: 'user' | 'admin' | string;
  avatar?: string;
  avatar_url?: string | null;
  phone?: string | null;
  gender?: 'male' | 'female' | string | null;
  birth_date?: string | null;
  preferred_shoe_size?: string | null;
  preferred_clothing_size?: string | null;
  preferred_style?: string | null;
  notification_prefs?: NotificationPreferences | null;
  loyalty_points?: number;
  has_password?: boolean;
  is_two_factor_enabled?: boolean;
}

export interface AuthContextType {
  currentUser: User | null;
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  isUser: boolean;
  isGuest: boolean;
  loginUser: (email: string, password: string) => Promise<any>;
  verify2FALogin: (tempToken: string, token: string) => Promise<User>;
  request2FAEmail: (tempToken: string) => Promise<void>;
  verify2FAEmail: (tempToken: string, code: string) => Promise<User>;
  loginWithGoogle: (idToken: string) => Promise<User>;
  registerUser: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (updatedData: Partial<User>) => Promise<User>;
  syncUser: (user: User | null) => void;
}

export interface Address {
  id?: number | string;
  user_id?: number | string;
  label: string;
  recipient_name?: string | null;
  phone: string;
  street_address: string;
  district?: string | null;
  city: string;
  province?: string | null;
  country: string;
  postal_code: string;
  courier_notes?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_default?: boolean;
}

export interface AddressFormData {
  label: string;
  recipient_name?: string;
  phone: string;
  street_address: string;
  district?: string;
  city: string;
  province?: string;
  country: string;
  postal_code: string;
  courier_notes?: string;
  is_default?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export interface SelectedLocationData {
  latitude: number;
  longitude: number;
  street_address?: string;
  city?: string;
  postal_code?: string;
}

// ==========================================
// 2. PRODUCT & CATALOG TYPES
// ==========================================

export interface Product {
  id: number | string;
  name: string;
  description?: string;
  price: number;
  oldPrice?: number;
  stock?: number;
  category_id?: number | string;
  category?: string;
  img_url?: string;
  image_url?: string;
  image?: string;
  sub?: string;
  rating?: number;
  gender?: string;
  brand?: string;
  color?: string;
  material?: string;
  sole?: string;
  is_popular?: boolean;
}

export interface ProductMeta {
  name?: string;
  img_url?: string;
  price?: number;
  size?: string;
}

export interface ProductCardProps {
  product: Product;
  pageBg?: string;
}

export interface WishlistItem {
  id: number;
  product_id: number;
  name: string;
  slug: string;
  price: number;
  img_url: string;
  category_name?: string;
}

export interface Category {
  id: number | string;
  name: string;
  img_url?: string;
}

export interface CatalogFilterState {
  selectedTopCategory: string;
  selectedGenders: string[];
  selectedBrands: string[];
  selectedPriceRange: string;
  selectedColors: string[];
  selectedMaterials: string[];
  selectedSoles: string[];
  searchQuery: string;
}

// ==========================================
// 3. CART TYPES
// ==========================================

export interface CartItem {
  id?: number | string;
  product_id: number | string;
  quantity: number;
  size?: string;
  price?: number;
  price_at_addition?: number;
  product_name?: string;
  product_img_url?: string;
  Product?: Product;
  product?: Product;
}

export interface CartData {
  items: CartItem[];
  total_price: number;
  total_items?: number;
}

export interface CartContextType {
  cartData: CartData;
  cartLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (
    product_id: number | string,
    product_variant_id?: number | string,
    quantity?: number,
    meta?: ProductMeta
  ) => Promise<void>;
  updateQuantity: (itemId: number | string, quantity: number) => Promise<void>;
  removeItem: (itemId: number | string) => Promise<void>;
  clearCart: () => void;
  getCartCount: () => number;
}

// ==========================================
// 4. ORDER & HISTORY TYPES
// ==========================================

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

// ==========================================
// 5. PAYMENT & INSTRUCTION TYPES
// ==========================================

export interface PaymentOption {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  desc: string;
  img_url?: string;
  tags?: string[];
}

export interface PaymentCategory {
  id: string;
  title: string;
  subtitle: string;
  icon?: React.ElementType;
  badge?: string;
  options: PaymentOption[];
}

export interface PaymentMethodProps {
  paymentType: string;
  setPaymentType: (type: string) => void;
}

export interface PaymentOptionCardProps {
  option: PaymentOption;
  isSelected: boolean;
  onSelect: () => void;
}

export interface PaymentCategorySectionProps {
  category: PaymentCategory;
  isOpen: boolean;
  onToggle: (catId: string) => void;
  paymentType: string;
  setPaymentType: (type: string) => void;
}

export interface PaymentInstructionProps {
  order: any;
  payment: any;
  totalGrand?: number;
  navigate: (path: string) => void;
}

export type DirectPaymentSuccessProps = PaymentInstructionProps;
export type PaymentSuccessProps = PaymentInstructionProps;

export interface PaymentInstructionStep {
  step: number;
  text: string;
  strong?: string;
  variable?: 'vaNumber' | 'billKey' | 'billerCode' | 'finalAmount';
}

export interface PaymentInstructionSection {
  id: string;
  title: string;
  steps: string[];
}

// ==========================================
// 6. SHIPPING TYPES
// ==========================================

export interface ShippingOption {
  courier_code?: string;
  courier_name: string;
  service_code?: string;
  service_name: string;
  full_name: string;
  price: number;
  duration?: string;
  description?: string;
  shipping_type?: string;
}

export interface ShippingCategory {
  id: string;
  title: string;
  subtitle: string;
  icon?: React.ElementType;
  badge?: string;
  options: ShippingOption[];
}

export interface ShippingMethodProps {
  courier: string;
  setCourier: (courier: string) => void;
  options?: ShippingOption[];
  onSelectOption?: (option: ShippingOption) => void;
  loading?: boolean;
  storeConfigured?: boolean;
  originInfo?: {
    id?: number;
    store_name?: string;
    city?: string;
    province?: string;
    postal_code?: string;
    distance_km?: number | null;
    selection_reason?: string | null;
  } | null;
  shippingNotice?: string | null;
}

export interface ShippingOptionCardProps {
  option: ShippingOption;
  isSelected: boolean;
  onSelect: () => void;
}

export interface ShippingCategorySectionProps {
  category: ShippingCategory;
  isOpen: boolean;
  onToggle: (catId: string) => void;
  courier: string;
  setCourier: (courier: string) => void;
  onSelectOption?: (option: ShippingOption) => void;
}

// ==========================================
// 7. CHECKOUT UI & MODAL TYPES
// ==========================================

export interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressId: number | string | null;
  onSelectAddress?: (id: number | string) => void;
}

export interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: AddressFormData;
  setForm: React.Dispatch<React.SetStateAction<AddressFormData>>;
  onSubmit: (e: React.FormEvent) => void;
}

export interface OrderSummaryProps {
  items: CartItem[];
  totalHargaProduk: number;
  shippingCost: number;
  totalGrand: number;
  submittingOrder: boolean;
  onPlaceOrder: () => void;
  productVoucherCode?: string | null;
  shippingVoucherCode?: string | null;
  usePoints?: boolean;
  loyaltyPoints?: number;
  promoBreakdown?: {
    productVoucher?: { code: string; description: string; discountType: string; discountAmount: number } | null;
    shippingVoucher?: { code: string; description: string; discountType: string; discountAmount: number } | null;
    pointsUsed: number;
    pointsDiscount: number;
    totalDiscount: number;
    finalShippingCost: number;
    finalTotalAmount: number;
  } | null;
  onOpenProductVoucherModal?: () => void;
  onOpenShippingVoucherModal?: () => void;
  onTogglePoints?: (val: boolean) => void;
  onRemoveProductVoucher?: () => void;
  onRemoveShippingVoucher?: () => void;
  isAutoApplied?: boolean;
}

export interface OrderSuccessState {
  order: Order;
  payment: any;
  totalAmount?: number;
}

// ==========================================
// 8. AUTH COMPONENT PROPS
// ==========================================

export interface AuthHeroBannerProps {
  headline: React.ReactNode;
  description: string;
  kicker?: string;
}

export interface MfaVerificationViewProps {
  email: string;
  otpCode: string;
  otpMode: 'totp' | 'email';
  verifyingMfa: boolean;
  errorMessage: string;
  onOtpCodeChange: (code: string) => void;
  onOtpModeChange: (mode: 'totp' | 'email') => void;
  onSubmit: (e: React.FormEvent) => void;
  onSendEmailOtp: () => void;
  onBackToLogin: () => void;
}

export interface LoginFormViewProps {
  register: UseFormRegister<any>;
  handleSubmit: (e: React.FormEvent) => void;
  errors: FieldErrors<any>;
  isSubmitting: boolean;
  showPassword: boolean;
  rememberMe: boolean;
  errorMessage: string;
  onToggleShowPassword: () => void;
  onRememberMeChange: (checked: boolean) => void;
  onForgotPassword: () => void;
  onGoogleLogin: () => void;
}

export interface RegisterFormViewProps {
  register: UseFormRegister<any>;
  handleSubmit: (e: React.FormEvent) => void;
  errors: FieldErrors<any>;
  isSubmitting: boolean;
  showPassword: boolean;
  errorMessage: string;
  onToggleShowPassword: () => void;
}

// ==========================================
// 9. PROFILE COMPONENT PROPS
// ==========================================

export interface ProfileSidebarNavProps {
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

export interface ProfilePersonalInfoTabProps {
  firstName: string;
  lastName: string;
  displayEmail: string;
  phone: string;
  phoneError?: string;
  birthDate: string;
  gender: 'male' | 'female';
  preferredShoeSize: string;
  preferredClothingSize: string;
  preferredStyle: string;
  notificationPrefs: NotificationPreferences;
  profileSaving: boolean;
  profileSuccess: boolean;
  onFirstNameChange: (val: string) => void;
  onLastNameChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onBirthDateChange: (val: string) => void;
  onGenderChange: (val: 'male' | 'female') => void;
  onPreferredShoeSizeChange: (val: string) => void;
  onPreferredClothingSizeChange: (val: string) => void;
  onPreferredStyleChange: (val: string) => void;
  onNotificationPrefChange: (key: keyof NotificationPreferences, val: boolean) => void;
  onSave: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export interface ProfileAddressesTabProps {
  addresses: Address[];
  loadingAddresses: boolean;
  defaultAddressId?: string | number;
  onOpenAddModal: () => void;
  onEditAddress: (addr: Address) => void;
  onSetDefaultAddress: (id: string | number) => void;
  onDeleteAddress: (id: string | number) => void;
}

export interface ProfileSecurityTabProps {
  passwordForm: { oldPassword: string; newPassword: string };
  passwordSaving: boolean;
  passwordSuccess: boolean;
  twoFactorEnabled: boolean;
  loading2Fa: boolean;
  hasPassword?: boolean;
  sessionsInfo?: {
    activeCount: number;
    httpOnlyCookieActive: boolean;
    sessions: Array<{ id: number; created_at: string; expires_at: string }>;
  };
  loggingOutAll?: boolean;
  exportingData?: boolean;
  onPasswordFormChange: (field: 'oldPassword' | 'newPassword', val: string) => void;
  onChangePassword: (e: React.FormEvent) => void;
  onStart2FaSetup: () => void;
  onOpenDisable2Fa: () => void;
  onLogoutAllSessions?: () => void;
  onExportData?: () => void;
  onOpenDeleteAccountModal?: () => void;
}

export interface ProfileFeedbackTabProps {
  feedbackCategory: string;
  feedbackRating: number;
  feedbackMessage: string;
  feedbackSending: boolean;
  onCategoryChange: (cat: string) => void;
  onRatingChange: (rating: number) => void;
  onMessageChange: (msg: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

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

// ==========================================
// 10. ADMIN COMPONENT PROPS
// ==========================================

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

// ==========================================
// 11. PRODUCT DETAIL COMPONENT PROPS
// ==========================================

export interface ProductImageGalleryProps {
  selectedImage: string;
  galleryImages: string[];
  productName: string;
  isFavorite: boolean;
  onSelectImage: (img: string) => void;
  onToggleWishlist: () => void;
}

export interface ProductVariantPickerProps {
  variants: any[];
  selectedVariant: any;
  onSelectVariant: (variant: any) => void;
}

export interface ProductActionButtonsProps {
  addedSuccess?: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

// Cart Module Component Props
export interface CartEmptyStateProps {
  title?: string;
  description?: string;
}

export interface CartHeaderProps {
  itemCount: number;
}

export interface CartItemRowProps {
  item: any;
  onUpdateQuantity: (id: any, newQuantity: number) => void;
  onRemoveItem: (id: any) => void;
}

export interface CartOrderSummaryProps {
  totalItems: number;
  totalHarga: number;
  onProceedCheckout: () => void;
}

// Product Review Types
export interface Review {
  id: number;
  product_id: number;
  rating: number;
  comment: string;
  created_at: string;
  user_name: string;
}

export interface ReviewStats {
  avg_rating: number;
  total_reviews: number;
}

export interface ReviewSectionProps {
  productId: number;
}



