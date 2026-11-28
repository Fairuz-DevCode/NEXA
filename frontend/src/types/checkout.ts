import type { CartItem } from './cart';
import type { Order } from './order';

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
