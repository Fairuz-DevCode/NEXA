import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../../product/components/ProductCard';
import { useLandingPage } from '../hooks/useLandingPage';

export interface TopProductsSectionProps {
  topProducts?: any[];
  loadingTop?: boolean;
}

export const TopProductsSection: React.FC<TopProductsSectionProps> = ({
  topProducts: propProducts,
  loadingTop: propLoading,
}) => {
  const navigate = useNavigate();
  const hookData = useLandingPage();

  const topProducts = propProducts !== undefined ? propProducts : hookData.topProducts;
  const loadingTop = propLoading !== undefined ? propLoading : hookData.loadingTop;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black font-headline tracking-tight text-gray-900">
            Top Products
          </h2>
          <p className="text-xs text-gray-400 font-label mt-0.5">
            Produk paling laris dengan ulasan terbaik minggu ini
          </p>
        </div>
        <button
          onClick={() => navigate('/product')}
          className="text-xs font-extrabold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>Lihat Semua Produk</span>
          <span>&rarr;</span>
        </button>
      </div>

      {/* 1 Baris Grid 5 Kartu */}
      {loadingTop ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-72 bg-gray-200/80 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
          {topProducts.map((p: any) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default TopProductsSection;
