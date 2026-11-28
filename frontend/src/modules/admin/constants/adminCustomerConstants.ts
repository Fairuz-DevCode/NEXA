import { TableColumnHeader } from './adminOrderConstants';

export const CUSTOMER_TABLE_COLUMNS: TableColumnHeader[] = [
  { label: 'NO', align: 'center', className: 'w-12 font-bold text-gray-500' },
  { label: 'PELANGGAN', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'KONTAK & ALAMAT', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'TOTAL TRANSAKSI', align: 'center', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'TOTAL BELANJA', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'STATUS', align: 'center', className: 'whitespace-nowrap border-l border-gray-200/80' },
  { label: 'BERGABUNG', align: 'left', className: 'whitespace-nowrap border-l border-gray-200/80' },
];

export const FEEDBACK_CATEGORIES = [
  'Semua',
  'Produk & Kualitas',
  'Pengiriman & Kurir',
  'Pembayaran & Transaksi',
  'Tampilan & Pengalaman Website',
  'Layanan Pelanggan',
  'Lainnya',
];
