import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { CartEmptyStateProps } from '../../../types';

export const CartEmptyState: React.FC<CartEmptyStateProps> = ({
  title = 'Keranjang Belanja Anda Kosong',
  description = 'Jelajahi koleksi sneakers dan footwear kami lalu tambahkan produk ke keranjang belanja Anda.',
}) => {
  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 lg:py-10 font-body">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-header text-gray-900">Keranjang Belanja</h1>
          <p className="text-xs text-gray-500 mt-1">Produk-produk streetwear yang Anda pilih untuk dibeli.</p>
        </div>
      </div>

      <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
        <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">{description}</p>
        <Link
          to="/product"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold font-label shadow-md shadow-blue-600/20 transition-all cursor-pointer"
        >
          Mulai Belanja <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default CartEmptyState;
