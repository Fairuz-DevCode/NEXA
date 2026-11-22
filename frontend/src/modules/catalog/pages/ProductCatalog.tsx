import React from 'react';
import { SlidersHorizontal, Search, RotateCcw, Check, ChevronDown, X } from 'lucide-react';
import { useProductCatalog } from '../hooks/useProductCatalog';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { CatalogSkeleton } from '../../../shared/components/SkeletonLoader';

export const ProductCatalog: React.FC = () => {
  const {
    products,
    loading,
    isNewArrivals,
    activeCollection,
    isMobileFilterOpen,
    setIsMobileFilterOpen,
    activeFilterCount,
    filters,
    options,
    handlers,
  } = useProductCatalog();

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-gray-900 font-body pb-20 pt-4">
      {/* Top Banner Header */}
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 mb-6">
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
                    onClick={() => handlers.resetFilters()}
                    className="hover:text-blue-200 transition-colors cursor-pointer text-xs font-black leading-none"
                    title="Hapus filter koleksi"
                  >
                    ✕
                  </button>
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-500 font-label mt-1">
              Menampilkan <span className="font-bold text-blue-600">{products.length}</span>{' '}
              {isNewArrivals
                ? 'produk terbaru yang baru ditambahkan dalam 7 hari terakhir'
                : activeCollection
                ? `produk untuk kategori koleksi ${activeCollection}`
                : 'produk pilihan terbaik'}
            </p>
          </div>

          {/* Search bar & Filter Trigger for Mobile */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari sepatu, brand..."
                value={filters.searchQuery}
                onChange={(e) => handlers.setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white rounded-full border border-gray-200 text-xs focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 shadow-2xs transition-all"
              />
              {filters.searchQuery && (
                <button
                  onClick={() => handlers.setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-bold font-label shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter ({activeFilterCount})</span>
            </button>
          </div>
        </div>

        {/* Top Category Horizontal Scroll Pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-4 scrollbar-none">
          {options.topCategories.map((cat) => {
            const active = filters.selectedTopCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handlers.setSelectedTopCategory(cat)}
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

      {/* Main Content Layout */}
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        <div className="flex gap-8">
          {/* Sidebar Filter for Desktop */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-6 bg-white p-6 rounded-3xl border border-gray-150 shadow-xl shadow-gray-200/70 h-fit sticky top-20 lg:top-22 xl:top-24">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="font-extrabold text-sm font-headline tracking-wider text-gray-900 uppercase">
                Filter ({activeFilterCount})
              </h2>
              {activeFilterCount > 0 && (
                <button
                  onClick={handlers.resetFilters}
                  className="text-[11px] font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            {/* Gender Filter */}
            <div>
              <h3 className="text-xs font-bold font-label text-gray-900 mb-2">Gender</h3>
              <div className="space-y-1.5">
                {options.genders.map((g) => {
                  const checked = filters.selectedGenders.includes(g);
                  return (
                    <label
                      key={g}
                      onClick={() => handlers.toggleGender(g)}
                      className="flex items-center justify-between text-xs text-gray-600 hover:text-blue-600 cursor-pointer py-1"
                    >
                      <span>{g}</span>
                      <div
                        className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                          checked
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-gray-300 bg-white group-hover:border-blue-400'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Brand Filter */}
            <div>
              <h3 className="text-xs font-bold font-label text-gray-900 mb-2">Brand</h3>
              <div className="space-y-1.5">
                {options.brandsList.map((b) => {
                  const checked = filters.selectedBrands.includes(b);
                  return (
                    <label
                      key={b}
                      onClick={() => handlers.toggleBrand(b)}
                      className="flex items-center justify-between text-xs text-gray-600 hover:text-blue-600 cursor-pointer py-1"
                    >
                      <span>{b}</span>
                      <div
                        className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                          checked
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-gray-300 bg-white group-hover:border-blue-400'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Price Range Filter */}
            <div>
              <h3 className="text-xs font-bold font-label text-gray-900 mb-2">Harga</h3>
              <div className="space-y-1.5">
                {options.priceRanges.map((r) => {
                  const checked = filters.selectedPriceRange === r.label;
                  return (
                    <label
                      key={r.label}
                      onClick={() =>
                        handlers.setSelectedPriceRange(checked ? '' : r.label)
                      }
                      className="flex items-center justify-between text-xs text-gray-600 hover:text-blue-600 cursor-pointer py-1"
                    >
                      <span>{r.label}</span>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                          checked
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-gray-300 bg-white group-hover:border-blue-400'
                        }`}
                      >
                        {checked && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="flex-1">
            {loading ? (
              <CatalogSkeleton count={6} />
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-gray-200/80 shadow-xs">
                <p className="text-base font-bold font-headline text-gray-700">
                  Tidak ada produk yang cocok dengan filter kamu.
                </p>
                <button
                  onClick={handlers.resetFilters}
                  className="mt-4 px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold font-label shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProductCatalog;
