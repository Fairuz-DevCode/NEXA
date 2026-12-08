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
