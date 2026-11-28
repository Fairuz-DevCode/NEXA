import type { Product, ProductMeta } from './product';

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
