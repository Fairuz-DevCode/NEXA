import React from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const WishlistEmptyState: React.FC = () => (
  <div className="py-14 text-center">
    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4 text-gray-400">
      <Heart className="w-7 h-7" />
    </div>
    <h3 className="text-sm font-bold font-headline text-gray-900 mb-1">
      Wishlist Anda Kosong
    </h3>
    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-5 font-body">
      Jelajahi koleksi sneakers dan footwear kami lalu tandai produk favorit Anda.
    </p>
    <Link
      to="/product"
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold font-label transition-colors cursor-pointer shadow-xs"
    >
      <span>Mulai Belanja</span>
      <ArrowRight className="w-4 h-4" />
    </Link>
  </div>
);
