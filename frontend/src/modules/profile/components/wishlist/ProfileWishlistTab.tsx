import React from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../../../../shared';
import { ProductCardSkeleton } from '../../../../shared/components/SkeletonLoader';
import { useWishlist } from '../../hooks/useWishlist';

export const ProfileWishlistTab: React.FC = () => {
  const { items, loading, handleRemove } = useWishlist();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-base font-bold font-headline text-gray-900">Wishlist Saya</h2>
          <p className="text-xs text-gray-500 font-label mt-0.5">
            Produk-produk yang Anda sukai dan simpan.
          </p>
        </div>
        <span className="text-xs font-label font-bold bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
          Total {items.length} Produk
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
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
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => {
            const productPath = `/product/${item.slug || item.product_id}`;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-200/80 p-3 shadow-2xs hover:shadow-md hover:border-gray-300 transition-all flex flex-col justify-between group"
              >
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-50 mb-3 flex items-center justify-center p-3.5">
                  <Link to={productPath} className="w-full h-full flex items-center justify-center">
                    <ProductImage
                      src={item.img_url}
                      alt={item.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.product_id)}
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
          })}
        </div>
      )}
    </div>
  );
};

export default ProfileWishlistTab;
