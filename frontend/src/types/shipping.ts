import type React from 'react';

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
