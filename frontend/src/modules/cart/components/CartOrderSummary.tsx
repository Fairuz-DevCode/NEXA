import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CartOrderSummaryProps } from '../../../types';

export const CartOrderSummary: React.FC<CartOrderSummaryProps> = ({
  totalItems,
  totalHarga,
  onProceedCheckout,
}) => {
  return (
    <div className="lg:col-span-1">
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm sticky top-24 space-y-4">
        <h2 className="text-base font-extrabold font-headline text-gray-900 border-b border-gray-100 pb-3">
          Ringkasan Pesanan
        </h2>

        <div className="space-y-2 text-xs font-label">
          <div className="flex justify-between text-gray-500">
            <span>Total Item</span>
            <span className="font-bold text-gray-900">{totalItems} Barang</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Subtotal Produk</span>
            <span className="font-bold text-gray-900">Rp {totalHarga.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold text-gray-900 font-label">Total Belanja</span>
            <span className="text-lg font-black font-headline text-blue-600">
              Rp {totalHarga.toLocaleString('id-ID')}
            </span>
          </div>

          <button
            type="button"
            onClick={onProceedCheckout}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold font-label shadow-md shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Lanjut ke Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartOrderSummary;
