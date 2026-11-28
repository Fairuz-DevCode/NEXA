export interface TableColumnHeader {
  label: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export const ADMIN_ORDER_FILTER_TABS: string[] = [
  'Semua',
  'Pending',
  'Paid',
  'Packing',
  'Shipped',
  'Completed',
  'Cancel',
];

export const ORDER_STATUS_SELECT_OPTIONS: { value: string; label: string }[] = [
  { value: 'pending', label: 'Menunggu Pembayaran (Pending)' },
  { value: 'paid', label: 'Sudah Dibayar (Paid)' },
  { value: 'packing', label: 'Sedang Dikemas (Packing)' },
  { value: 'shipped', label: 'Dikirim (Shipped)' },
  { value: 'completed', label: 'Selesai (Completed)' },
  { value: 'cancel', label: 'Dibatalkan (Cancel)' },
];

export const ADMIN_LOGISTICS_TABLE_COLUMNS: TableColumnHeader[] = [
  { label: 'NO', align: 'center', className: 'w-12 font-bold text-gray-500' },
  { label: 'NO. ORDER & TANGGAL', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'PELANGGAN & TUJUAN', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'PRODUK', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'ITEMS', align: 'center', className: 'border-l border-gray-200/80 min-w-[70px]' },
  { label: 'VARIANTS', align: 'center', className: 'border-l border-gray-200/80 min-w-[70px]' },
  { label: 'PENGIRIMAN & RESI', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'STATUS ORDER', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'TOTAL BIAYA', align: 'left', className: 'border-l border-gray-200/80 min-w-[130px]' },
  { label: 'SETUJUI', align: 'center', className: 'border-l border-gray-200/80 min-w-[85px]' },
  { label: 'BATALKAN', align: 'center', className: 'border-l border-gray-200/80 min-w-[85px]' },
  { label: 'STATUS', align: 'center', className: 'border-l border-gray-200/80 min-w-[80px]' },
];

export const ADMIN_FINANCE_TABLE_COLUMNS: TableColumnHeader[] = [
  { label: 'NO', align: 'center', className: 'w-12' },
  { label: 'NO. ORDER & TANGGAL', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'PELANGGAN', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'HARGA ASLI', align: 'right', className: 'border-l border-gray-200/80' },
  { label: 'ONGKIR', align: 'right', className: 'border-l border-gray-200/80' },
  { label: 'DISKON TOKO', align: 'right', className: 'border-l border-gray-200/80' },
  { label: 'SUBSIDI ONGKIR', align: 'right', className: 'border-l border-gray-200/80' },
  { label: 'POIN', align: 'right', className: 'border-l border-gray-200/80' },
  { label: 'DIBAYAR PEMBELI', align: 'right', className: 'border-l border-gray-200/80 bg-sky-50/40' },
  { label: 'SETOR KURIR', align: 'right', className: 'border-l border-gray-200/80 bg-amber-50/40' },
  { label: 'BERSIH TOKO', align: 'right', className: 'border-l border-gray-200/80 bg-emerald-50/40' },
  { label: 'STATUS', align: 'center', className: 'border-l border-gray-200/80' },
  { label: 'AKSI', align: 'center', className: 'border-l border-gray-200/80' },
];

export interface OrderStatusBadgeConfig {
  label: string;
  textColor: string;
  iconColor: string;
  iconType: 'Clock' | 'CheckCircle2' | 'Package' | 'Truck' | 'XCircle';
}

export const ADMIN_ORDER_STATUS_CONFIG: Record<string, OrderStatusBadgeConfig> = {
  pending: { label: 'Menunggu Bayar', textColor: 'text-gray-900', iconColor: 'text-gray-400', iconType: 'Clock' },
  paid: { label: 'Sudah Dibayar', textColor: 'text-gray-900', iconColor: 'text-blue-600', iconType: 'CheckCircle2' },
  packing: { label: 'Sedang Dikemas', textColor: 'text-amber-700', iconColor: 'text-amber-600', iconType: 'Package' },
  shipped: { label: 'Dikirim', textColor: 'text-gray-900', iconColor: 'text-gray-400', iconType: 'Truck' },
  completed: { label: 'Selesai', textColor: 'text-gray-900', iconColor: 'text-emerald-600', iconType: 'CheckCircle2' },
  cancel: { label: 'Dibatalkan', textColor: 'text-rose-600', iconColor: 'text-rose-500', iconType: 'XCircle' },
  cancelled: { label: 'Dibatalkan', textColor: 'text-rose-600', iconColor: 'text-rose-500', iconType: 'XCircle' },
  dibatalkan: { label: 'Dibatalkan', textColor: 'text-rose-600', iconColor: 'text-rose-500', iconType: 'XCircle' },
};
