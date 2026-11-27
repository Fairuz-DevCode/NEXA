export interface VoucherItem {
  id: number;
  code: string;
  desc: string;
  type: string;
  discount: string;
  discountValue?: number;
  minPurchase?: number;
  quota?: number | null;
  usedCount?: number;
  used: string;
  progress: number;
  period: string;
  active: boolean;
  distributionType?: string;
  targetUserId?: number | null;
}

export const INITIAL_NEW_VOUCHER_FORM = {
  code: '',
  desc: '',
  type: 'Persentase (%)',
  discount: '',
  quota: '100',
  period: 'Always On',
};
