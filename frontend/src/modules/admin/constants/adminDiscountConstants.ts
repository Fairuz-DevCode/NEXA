import { TableColumnHeader } from './adminOrderConstants';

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

export const VOUCHER_FILTER_TABS = ['Semua', 'Aktif', 'Nonaktif'] as const;

export const REWARD_AMOUNT_PRESETS = [50000, 100000, 250000, 500000];

export const VOUCHER_TABLE_COLUMNS: TableColumnHeader[] = [
  { label: 'NO', align: 'center', className: 'w-12 font-bold text-gray-500' },
  { label: 'KODE VOUCHER', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'KAMPANYE & DISTRIBUSI', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'NILAI POTONGAN', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'KUOTA TERPAKAI', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'PERIODE AKTIF', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'STATUS KAMPANYE', align: 'center', className: 'border-l border-gray-200/80' },
  { label: 'AKSI', align: 'center', className: 'border-l border-gray-200/80' },
];

export const REWARD_TABLE_COLUMNS: TableColumnHeader[] = [
  { label: 'NO', align: 'center', className: 'w-12 font-bold text-gray-500' },
  { label: 'PELANGGAN', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'KONTAK & ALAMAT', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'TOTAL TRANSAKSI', align: 'center', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'TOTAL BELANJA', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'STATUS', align: 'center', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'BERGABUNG', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'AKSI REWARD', align: 'center', className: 'whitespace-nowrap border-l border-gray-200/80 bg-blue-50/40 text-blue-700' },
];
