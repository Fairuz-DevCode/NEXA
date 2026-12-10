import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductImage } from '@/components/shared';
import { WishlistCardItemProps } from '@/types';

export const WishlistCardItem: React.FC<WishlistCardItemProps> = ({ item, onRemove }) => {
  const productPath = `/product/${item.slug || item.product_id}`;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-3 shadow-2xs hover:shadow-md hover:border-gray-300 transition-all flex flex-col justify-between group">
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F3F6] dark:bg-[#ECEFF3] mb-3 flex items-center justify-center p-3.5">
        <Link to={productPath} className="w-full h-full flex items-center justify-center">
          <ProductImage
            src={item.img_url}
            alt={item.name}
            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <button
          type="button"
          onClick={() => onRemove(item.product_id)}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 shadow-xs hover:scale-110 text-rose-500 flex items-center justify-center transition-transform cursor-pointer"
          title="Hapus dari Wishlist"
        >
          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
        </button>
      </div>

      <div className="px-0.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <span className="text-[10px] font-label font-bold text-gray-400 uppercase tracking-wider block mb-0.5">
            {item.category_name || 'Footwear'}
          </span>
          <Link
            to={productPath}
            className="font-bold text-gray-900 text-xs sm:text-[13px] hover:text-sky-600 line-clamp-1 block transition-colors"
          >
            {item.name}
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
          <span className="font-headline font-black text-gray-900 text-xs sm:text-sm">
            Rp {Number(item.price).toLocaleString('id-ID')}
          </span>
          <Link
            to={productPath}
            className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold font-label transition-colors shadow-2xs shrink-0"
          >
            Beli
          </Link>
        </div>
      </div>
    </div>
  );
};
