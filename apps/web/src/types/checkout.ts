import type React from 'react';
import type { CartItem } from './cart';
import type { Order } from './order';
import type { Address } from './address';
import type { ShippingOption, ShippingCategory } from './shipping';
import type { PaymentOption, PaymentCategory } from './payment';

export interface AddressSelectorProps {
  selectedAddress: Address | null;
  recipientName: string;
  onGoToAddressSelection: () => void;
}

export interface CheckoutAddressCardProps {
  address: Address;
  isSelected: boolean;
  isDefaultProfile: boolean;
  recipientName: string;
  onSelect: (id: string | number) => void;
  onConfirm: (id: string | number) => void;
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

export interface CheckoutAddressEmptyProps {
  onOpenAddModal: () => void;
}

export interface VoucherItem {
  code: string;
  title?: string;
  description?: string;
  discountType: string;
  discountLabel: string;
  discountValue: number;
  maxDiscount?: number | null;
  minPurchase: number;
  quota?: number | null;
  usedCount?: number;
  validUntil?: string | null;
  periodLabel?: string;
  active: boolean;
}

export interface VoucherPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  type: 'product' | 'shipping';
  subtotal: number;
  now: Date;
  activeTab: 'eligible' | 'ineligible';
  onTabChange: (tab: 'eligible' | 'ineligible') => void;
  manualCode: string;
  manualError: string | null;
  onManualCodeChange: (val: string) => void;
  onApplyManual: (e: React.FormEvent) => void;
  eligibleVouchers: VoucherItem[];
  ineligibleVouchers: VoucherItem[];
  selectedCode: string | null;
  onSelectVoucher: (code: string | null) => void;
  onAddMoreItems: () => void;
}

export interface OrderSummaryItemListProps {
  items: CartItem[];
}

export interface OrderSummaryPromoBannerProps {
  totalDiscount: number;
}

export interface OrderSummaryPromoSlotsProps {
  productVoucherCode?: string | null;
  shippingVoucherCode?: string | null;
  usePoints?: boolean;
  loyaltyPoints?: number;
  promoBreakdown?: OrderSummaryProps['promoBreakdown'];
  onOpenProductVoucherModal?: () => void;
  onOpenShippingVoucherModal?: () => void;
  onTogglePoints?: (val: boolean) => void;
  onRemoveProductVoucher?: () => void;
  onRemoveShippingVoucher?: () => void;
}

export interface OrderSummaryBreakdownProps {
  totalHargaProduk: number;
  shippingCost: number;
  totalGrand: number;
  promoBreakdown?: OrderSummaryProps['promoBreakdown'];
}

export interface VoucherManualInputProps {
  manualCode: string;
  manualError: string | null;
  onCodeChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export interface VoucherTabsHeaderProps {
  activeTab: 'eligible' | 'ineligible';
  onTabChange: (tab: 'eligible' | 'ineligible') => void;
  eligibleCount: number;
  ineligibleCount: number;
}

export interface VoucherEligibleItemProps {
  voucher: VoucherItem;
  isSelected: boolean;
  onSelect: () => void;
}

export interface VoucherIneligibleItemProps {
  voucher: VoucherItem;
  subtotal: number;
  now: Date;
  onAddMoreItems?: () => void;
}

export interface PaymentCountdownTimerProps {
  hours: string;
  minutes: string;
  seconds: string;
  isExpired: boolean;
}

export interface PaymentHeaderCardProps {
  orderNumber: string;
  finalAmount: number;
  countdown: PaymentCountdownTimerProps;
  onCheckStatus?: () => void;
  isCheckingStatus?: boolean;
}

export interface PaymentVaCardProps {
  bankName: string;
  vaNumber: string;
}

export interface PaymentMandiriCardProps {
  billerCode: string;
  billKey: string;
}

export interface PaymentQrisCardProps {
  qrUrl: string;
}

export interface PaymentSuccessCardProps {
  orderNumber: string;
  finalAmount: number;
  paymentType?: string;
  bankName?: string;
  onViewOrders: () => void;
  onContinueShopping: () => void;
}

export interface PaymentInstructionsAccordionProps {
  bankName: string;
  vaNumber: string;
  finalAmount: number;
  activeAccordion: string;
  onToggleAccordion: (tab: string) => void;
}

export interface ShippingMethodProps {
  categories: ShippingCategory[];
  openCategories: string[];
  onToggleCategory: (catId: string) => void;
  isOptionSelected: (opt: ShippingOption) => boolean;
  onSelectOption: (opt: ShippingOption) => void;
  getSelectedOptionForCategory: (cat: ShippingCategory) => ShippingOption | null;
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
  badgeText?: string;
  badgeColor?: string;
}

export interface ShippingCategorySectionProps {
  category: ShippingCategory;
  isOpen: boolean;
  onToggle: (id: string) => void;
  selectedOption: ShippingOption | null;
  isOptionSelected: (opt: ShippingOption) => boolean;
  onSelectOption: (opt: ShippingOption) => void;
}

export interface PaymentMethodProps {
  categories: PaymentCategory[];
  openCategories: string[];
  onToggleCategory: (catId: string) => void;
  selectedPaymentType: string;
  onSelectPayment: (id: string) => void;
  getSelectedOptionForCategory: (cat: PaymentCategory) => PaymentOption | null;
}

export interface PaymentOptionCardProps {
  option: PaymentOption;
  isSelected: boolean;
  onSelect: () => void;
}

export interface PaymentCategorySectionProps {
  category: PaymentCategory;
  isOpen: boolean;
  onToggle: (id: string) => void;
  selectedOption: PaymentOption | null;
  currentPaymentType: string;
  onSelectPayment: (id: string) => void;
}
