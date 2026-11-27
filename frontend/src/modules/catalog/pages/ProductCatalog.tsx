import React from 'react';
import { useProductCatalog } from '../hooks/useProductCatalog';
import {
  CatalogHeader,
  FilterSidebar,
  ProductGrid,
  MobileFilterDrawer,
} from '../components';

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
    <div className="min-h-screen bg-[#F6F7F9] text-gray-900 font-body pt-10 pb-20">
      {/* Top Banner Header & Search Bar */}
      <CatalogHeader
        isNewArrivals={isNewArrivals}
        activeCollection={activeCollection}
        searchQuery={filters.searchQuery}
        onSearchChange={handlers.setSearchQuery}
        activeFilterCount={activeFilterCount}
        onOpenMobileFilter={() => setIsMobileFilterOpen(true)}
        topCategories={options.topCategories}
        selectedTopCategory={filters.selectedTopCategory}
        onSelectTopCategory={handlers.setSelectedTopCategory}
        onResetCollection={handlers.resetFilters}
      />

      {/* Main Content Layout */}
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        <div className="flex gap-8">
          {/* Desktop Filter Sidebar */}
          <FilterSidebar
            activeFilterCount={activeFilterCount}
            onResetFilters={handlers.resetFilters}
            genders={options.genders}
            selectedGenders={filters.selectedGenders}
            onToggleGender={handlers.toggleGender}
            brands={options.brandsList}
            selectedBrands={filters.selectedBrands}
            onToggleBrand={handlers.toggleBrand}
            priceRanges={options.priceRanges}
            selectedPriceRange={filters.selectedPriceRange}
            onSelectPriceRange={(range) =>
              handlers.setSelectedPriceRange(
                filters.selectedPriceRange === range ? '' : range
              )
            }
          />

          {/* Product Grid Area */}
          <ProductGrid
            products={products}
            loading={loading}
            onResetFilters={handlers.resetFilters}
          />
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <MobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        activeFilterCount={activeFilterCount}
        onResetFilters={handlers.resetFilters}
        genders={options.genders}
        selectedGenders={filters.selectedGenders}
        onToggleGender={handlers.toggleGender}
        brands={options.brandsList}
        selectedBrands={filters.selectedBrands}
        onToggleBrand={handlers.toggleBrand}
        priceRanges={options.priceRanges}
        selectedPriceRange={filters.selectedPriceRange}
        onSelectPriceRange={(range) =>
          handlers.setSelectedPriceRange(
            filters.selectedPriceRange === range ? '' : range
          )
        }
      />
    </div>
  );
};

export default ProductCatalog;
