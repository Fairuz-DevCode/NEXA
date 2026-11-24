import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CartHeaderProps } from '../../../types';

export const CartHeader: React.FC<CartHeaderProps> = ({ itemCount }) => {
  return (
    <div className="flex items-center gap-3 border-b border-gray-200 pb-4 mb-6">
      <Link
        to="/"
        className="p-1.5 -ml-1.5 rounded-xl text-gray-700 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
        title="Kembali Belanja"
      >
        <ArrowLeft className="w-5 h-5" />
      </Link>
      <h1 className="text-2xl font-extrabold font-headline text-gray-900 tracking-tight">
        Keranjang Belanja ({itemCount} Item)
      </h1>
    </div>
  );
};

export default CartHeader;
