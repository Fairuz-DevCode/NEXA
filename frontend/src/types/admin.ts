import type React from 'react';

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
