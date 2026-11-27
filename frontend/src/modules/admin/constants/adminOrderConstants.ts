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
