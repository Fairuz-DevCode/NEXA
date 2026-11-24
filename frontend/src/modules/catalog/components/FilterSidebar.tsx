import React from 'react';
import { RotateCcw, Check } from 'lucide-react';

interface FilterSidebarProps {
  activeFilterCount: number;
  onResetFilters: () => void;
  genders: string[];
  selectedGenders: string[];
  onToggleGender: (gender: string) => void;
  brands: string[];
  selectedBrands: string[];
  onToggleBrand: (brand: string) => void;
  priceRanges: { label: string; min?: number; max?: number }[];
  selectedPriceRange: string;
  onSelectPriceRange: (rangeLabel: string) => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  activeFilterCount,
  onResetFilters,
  genders,
  selectedGenders,
  onToggleGender,
  brands,
  selectedBrands,
  onToggleBrand,
  priceRanges,
  selectedPriceRange,
  onSelectPriceRange,
}) => {
  return (
    <aside className="hidden lg:block w-64 shrink-0 space-y-6 bg-white p-6 rounded-3xl border border-gray-150 shadow-xl shadow-gray-200/70 h-fit sticky top-20 lg:top-22 xl:top-24">
      {/* Header filter */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h2 className="font-extrabold text-sm font-headline tracking-wider text-gray-900 uppercase">
          Filter ({activeFilterCount})
        </h2>
        {activeFilterCount > 0 && (
          <button
            onClick={onResetFilters}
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
          {genders.map((g) => {
            const checked = selectedGenders.includes(g);
            return (
              <label
                key={g}
                onClick={() => onToggleGender(g)}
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
          {brands.map((b) => {
            const checked = selectedBrands.includes(b);
            return (
              <label
                key={b}
                onClick={() => onToggleBrand(b)}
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
          {priceRanges.map((r) => {
            const checked = selectedPriceRange === r.label;
            return (
              <label
                key={r.label}
                onClick={() => onSelectPriceRange(checked ? '' : r.label)}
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
  );
};
