import React from 'react';
import { X, RotateCcw, Check } from 'lucide-react';
import { Button } from '../../../shared';

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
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

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  isOpen,
  onClose,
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
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 border-b border-gray-150 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-headline font-extrabold text-base text-gray-900 uppercase">
              Filter ({activeFilterCount})
            </h2>
            {activeFilterCount > 0 && (
              <button
                onClick={onResetFilters}
                className="text-[11px] font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer ml-2"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-700 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Gender */}
          <div>
            <h3 className="text-xs font-bold font-label text-gray-900 mb-2">Gender</h3>
            <div className="space-y-1.5">
              {genders.map((g) => {
                const checked = selectedGenders.includes(g);
                return (
                  <label
                    key={g}
                    onClick={() => onToggleGender(g)}
                    className="flex items-center justify-between text-xs text-gray-600 hover:text-blue-600 cursor-pointer py-1.5"
                  >
                    <span>{g}</span>
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                        checked
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Brand */}
          <div>
            <h3 className="text-xs font-bold font-label text-gray-900 mb-2">Brand</h3>
            <div className="space-y-1.5">
              {brands.map((b) => {
                const checked = selectedBrands.includes(b);
                return (
                  <label
                    key={b}
                    onClick={() => onToggleBrand(b)}
                    className="flex items-center justify-between text-xs text-gray-600 hover:text-blue-600 cursor-pointer py-1.5"
                  >
                    <span>{b}</span>
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                        checked
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Harga */}
          <div>
            <h3 className="text-xs font-bold font-label text-gray-900 mb-2">Harga</h3>
            <div className="space-y-1.5">
              {priceRanges.map((r) => {
                const checked = selectedPriceRange === r.label;
                return (
                  <label
                    key={r.label}
                    onClick={() => onSelectPriceRange(checked ? '' : r.label)}
                    className="flex items-center justify-between text-xs text-gray-600 hover:text-blue-600 cursor-pointer py-1.5"
                  >
                    <span>{r.label}</span>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                        checked
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {checked && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <div className="p-4 border-t border-gray-150">
          <Button variant="blue" className="w-full rounded-xl" onClick={onClose}>
            Terapkan Filter
          </Button>
        </div>
      </div>
    </div>
  );
};
