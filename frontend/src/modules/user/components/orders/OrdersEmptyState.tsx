import React from 'react';
import { ShoppingBag, ChevronRight } from 'lucide-react';
import { OrdersEmptyStateProps } from '../../../../types';

export const OrdersEmptyState: React.FC<OrdersEmptyStateProps> = ({ filterStatus }) => (
  <div className="py-14 text-center">
    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4 text-gray-400">
      <ShoppingBag size={28} />
    </div>
    <h3 className="text-sm font-bold font-headline text-gray-900 mb-1">
      Tidak ada pesanan ditemukan
    </h3>
    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-5 font-body">
      {filterStatus === 'ALL'
        ? 'Anda belum pernah membuat transaksi pesanan. Jelajahi katalog sekarang!'
        : 'Tidak ada transaksi dengan status ini.'}
    </p>
    <a
      href="/product"
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 text-white text-xs font-label font-bold hover:bg-sky-600 transition-colors shadow-xs"
    >
      <span>Mulai Belanja</span>
      <ChevronRight size={14} />
    </a>
  </div>
);
