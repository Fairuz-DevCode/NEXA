import type React from 'react';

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
