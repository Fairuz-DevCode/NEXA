import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '../../../shared';

interface CatalogHeaderProps {
  isNewArrivals: boolean;
  activeCollection: string | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFilterCount: number;
  onOpenMobileFilter: () => void;
  topCategories: string[];
  selectedTopCategory: string;
  onSelectTopCategory: (cat: string) => void;
  onResetCollection: () => void;
}

export const CatalogHeader: React.FC<CatalogHeaderProps> = ({
  isNewArrivals,
  activeCollection,
  searchQuery,
  onSearchChange,
  activeFilterCount,
  onOpenMobileFilter,
  topCategories,
  selectedTopCategory,
  onSelectTopCategory,
  onResetCollection,
}) => {
  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 mb-6">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200/80 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900">
              {isNewArrivals
                ? 'New Arrivals'
                : activeCollection
                ? `Koleksi ${activeCollection}`
                : 'Streetwear Catalog'}
            </h1>
            {isNewArrivals && (
              <span className="px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider rounded-full bg-blue-600 text-white shadow-sm shadow-blue-600/30">
                7 Hari Terakhir
              </span>
            )}
            {activeCollection && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider rounded-full bg-blue-600 text-white shadow-sm shadow-blue-600/30">
                <span>{activeCollection}</span>
                <button
                  onClick={onResetCollection}
                  className="hover:text-blue-200 transition-colors cursor-pointer text-xs font-black leading-none"
                  title="Hapus filter koleksi"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Search bar & Filter Trigger for Mobile */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64 lg:w-80 xl:w-96">
            <Search className="w-4 h-4 lg:w-4.5 lg:h-4.5 absolute left-3 lg:left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari sepatu, brand..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 lg:pl-11 pr-9 lg:pr-10 py-2 lg:py-2.5 bg-white rounded-full border border-gray-200 text-xs lg:text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 shadow-2xs transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 lg:right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
              </button>
            )}
          </div>

          <Button
            variant="blue"
            size="sm"
            className="lg:hidden rounded-full shadow-sm shadow-blue-600/20"
            onClick={onOpenMobileFilter}
            icon={SlidersHorizontal}
          >
            Filter ({activeFilterCount})
          </Button>
        </div>
      </div>

      {/* Top Category Horizontal Scroll Pills */}
      <div className="flex items-center gap-2 overflow-x-auto py-4 scrollbar-none">
        {topCategories.map((cat) => {
          const active = selectedTopCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectTopCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold font-label whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
};
