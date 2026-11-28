import { TableColumnHeader } from './adminOrderConstants';

export const INITIAL_PRODUCT_FORM = {
  category_id: '',
  name: '',
  price: '',
  gender: 'man',
  sku: '',
  slug: '',
  description: '',
  img_url: '',
  variants: [{ size: '40', stock: 10 }],
};

export const PRODUCT_TABLE_COLUMNS: TableColumnHeader[] = [
  { label: 'NO', align: 'center', className: 'w-12 font-bold text-gray-500' },
  { label: 'PRODUK & DETAIL', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'KATEGORI', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'SKU / BARCODE', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'HARGA BELI', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'HARGA JUAL', align: 'left', className: 'border-l border-gray-200/80' },
  { label: 'STOK LEVEL', align: 'center', className: 'border-l border-gray-200/80' },
  { label: 'AKSI CEPAT', align: 'center', className: 'border-l border-gray-200/80' },
];

export const PRODUCT_CATEGORY_TABS = [
  'Semua',
  'Sneakers & Kasual',
  'Formal & Oxford',
  'Boots & Tactical',
  'Heels & Flats',
];
