import React from 'react';
import { ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export interface ProductVariantFallback {
  id: number;
  size: string;
  stock: number;
}

export interface ProductGuaranteeItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

export const DEFAULT_FALLBACK_PRICE = 899000;

export const DEFAULT_PRODUCT_VARIANTS: ProductVariantFallback[] = [
  { id: 1, size: '36', stock: 10 },
  { id: 2, size: '37', stock: 15 },
  { id: 3, size: '38', stock: 8 },
  { id: 4, size: '39', stock: 12 },
  { id: 5, size: '40', stock: 5 },
  { id: 6, size: '41', stock: 9 },
];

export const PRODUCT_GUARANTEES: ProductGuaranteeItem[] = [
  { id: 'original', label: '100% Original', icon: ShieldCheck },
  { id: 'shipping', label: 'Bebas Ongkir', icon: Truck },
  { id: 'returns', label: 'Retur 30 Hari', icon: RefreshCw },
];
