import React from 'react';
import { Button } from '../../../shared';
import { CatalogSkeleton } from '../../../shared/components/SkeletonLoader';
import { ProductCard } from './ProductCard';
import { Product } from '../../../types';

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  onResetFilters: () => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  loading,
  onResetFilters,
}) => {
  return (
    <main className="flex-1">
      {loading ? (
        <CatalogSkeleton count={6} />
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-200/80 shadow-xs">
          <p className="text-base font-bold font-headline text-gray-700">
            Tidak ada produk yang cocok dengan filter kamu.
          </p>
          <Button
            variant="blue"
            size="sm"
            className="mt-4 rounded-full shadow-md shadow-blue-600/20"
            onClick={onResetFilters}
          >
            Reset Semua Filter
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
};
