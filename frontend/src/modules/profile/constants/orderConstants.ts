export interface OrderFilterTab {
  id: string;
  label: string;
}

export const ORDER_FILTER_TABS: OrderFilterTab[] = [
  { id: 'ALL', label: 'Semua Pesanan' },
  { id: 'PENDING', label: 'Belum Bayar' },
  { id: 'PROCESSING', label: 'Diproses' },
  { id: 'SHIPPED', label: 'Dikirim' },
  { id: 'COMPLETED', label: 'Selesai' },
  { id: 'CANCELLED', label: 'Dibatalkan' },
];

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Menunggu Pembayaran',
  PAID: 'Sedang Diproses',
  PROCESSING: 'Sedang Diproses',
  SHIPPED: 'Dalam Pengiriman',
  COMPLETED: 'Selesai',
  DELIVERED: 'Selesai',
  CANCELLED: 'Dibatalkan',
  CANCEL: 'Dibatalkan',
};
