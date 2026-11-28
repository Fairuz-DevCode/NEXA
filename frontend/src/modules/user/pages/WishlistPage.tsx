import React from 'react';
import { useWishlistPage } from '../hooks/useWishlistPage';
import { ProductCardSkeleton } from '../../../shared/components/SkeletonLoader';
import {
  WishlistEmptyState,
  WishlistCardItem,
} from '../components/wishlist';

export const WishlistPage: React.FC = () => {
  const { items, loading, handleRemove } = useWishlistPage();

  return (
    <div className="space-y-6">
      {/* 1. Header */}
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

      {/* 2. Grid Items, Loading Skeleton, atau Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <WishlistEmptyState />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => (
            <WishlistCardItem
              key={item.id}
              item={item}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
