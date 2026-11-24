import React from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { ProductCardSkeleton } from '../../../shared/components/SkeletonLoader';
import { useWishlist } from '../hooks/useWishlist';

export const WishlistPage: React.FC = () => {
  const { items, loading, handleRemove } = useWishlist();

  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 lg:py-10 font-body">
      <div className="flex items-center justify-start mb-8">
        <div>
          <h1 className="text-2xl font-bold font-header text-gray-900">Wishlist Saya</h1>
          <p className="text-xs text-gray-500 mt-1">Produk-produk yang Anda sukai dan simpan.</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800 mb-2">Wishlist Anda Kosong</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
            Jelajahi koleksi sneakers dan footwear kami lalu tandai produk favorit Anda.
          </p>
          <Link
            to="/product"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold font-label shadow-md shadow-blue-600/20 transition-all cursor-pointer"
          >
            Mulai Belanja <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => {
            const image = getImageUrl(item.img_url);
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 mb-3 flex items-center justify-center p-4">
                  <img
                    src={image}
                    alt={item.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemove(item.product_id)}
                    className="absolute top-2 right-2 p-2 rounded-full bg-white/80 backdrop-blur-md shadow-xs hover:bg-white text-red-500 transition-colors cursor-pointer"
                    title="Hapus dari Wishlist"
                  >
                    <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                  </button>
                </div>

                <div>
                  <span className="text-[10px] font-label font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    {item.category_name || 'Footwear'}
                  </span>
                  <Link
                    to={`/product/${item.slug || item.product_id}`}
                    className="font-bold text-gray-900 text-sm hover:text-blue-600 line-clamp-1 block mb-2"
                  >
                    {item.name}
                  </Link>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="font-headline font-black text-gray-900 text-sm">
                      Rp {Number(item.price).toLocaleString('id-ID')}
                    </span>
                    <Link
                      to={`/product/${item.slug || item.product_id}`}
                      className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-black hover:text-white text-gray-700 text-xs font-bold font-label transition-colors"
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

export default WishlistPage;
