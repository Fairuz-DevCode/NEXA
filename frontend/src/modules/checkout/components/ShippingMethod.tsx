import React from 'react';
import { ChevronDown, CheckCircle2, BadgeCheck, MapPin, AlertCircle } from 'lucide-react';
import {
  ShippingOption,
  ShippingCategory,
  ShippingMethodProps,
  ShippingOptionCardProps,
} from '../../../types';
import { getCourierBadge } from '../constants';
import { useShippingMethod } from '../hooks/useShippingMethod';

// ── 1. Sub-Komponen: Kartu Opsi Kurir ──
const ShippingOptionCard: React.FC<
  ShippingOptionCardProps & { badgeText: string; badgeColor: string }
> = ({ option, isSelected, onSelect, badgeText, badgeColor }) => (
  <button
    type="button"
    onClick={onSelect}
    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between gap-2.5 ${
      isSelected
        ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600 shadow-2xs'
        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
    }`}
  >
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-black font-headline tracking-wider shrink-0 shadow-2xs ${badgeColor}`}
        >
          {badgeText}
        </span>
        <span className="font-bold text-xs font-headline text-gray-900 truncate">
          {option.service_name}
        </span>
      </div>

      <div className="shrink-0">
        {isSelected ? (
          <CheckCircle2 className="w-4 h-4 text-blue-600" />
        ) : (
          <div className="w-4 h-4 rounded-full border border-gray-300" />
        )}
      </div>
    </div>

    <div className="flex items-baseline justify-between pt-1 border-t border-gray-100/80">
      <span
        className={`text-[10px] ${
          option.duration ? 'text-gray-500 font-medium' : 'text-gray-400'
        }`}
      >
        {option.duration || 'Reguler'}
      </span>
      <span className="text-xs sm:text-sm font-black text-gray-900 font-headline">
        Rp {Number(option.price || 0).toLocaleString('id-ID')}
      </span>
    </div>
  </button>
);

// ── 2. Sub-Komponen: Accordion Kategori Kurir ──
interface CategorySectionProps {
  category: ShippingCategory;
  isOpen: boolean;
  onToggle: (id: string) => void;
  selectedOption: ShippingOption | null;
  isOptionSelected: (opt: ShippingOption) => boolean;
  onSelectOption: (opt: ShippingOption) => void;
}

const ShippingCategorySection: React.FC<CategorySectionProps> = ({
  category,
  isOpen,
  onToggle,
  selectedOption,
  isOptionSelected,
  onSelectOption,
}) => (
  <div className="py-3 first:pt-0 last:pb-0">
    <button
      type="button"
      onClick={() => onToggle(category.id)}
      className="w-full py-2.5 px-1.5 flex items-center justify-between text-left transition-colors cursor-pointer rounded-xl hover:bg-gray-50/70 group"
    >
      <div className="pr-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-xs sm:text-sm font-bold font-headline text-gray-900 group-hover:text-blue-600 transition-colors">
            {category.title}
          </h3>
          {category.badge && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-label bg-gray-100 text-gray-700">
              {category.badge}
            </span>
          )}
        </div>
        <p className="text-[11px] text-gray-400 font-body mt-0.5 line-clamp-1">
          {category.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0 pl-2">
        {selectedOption && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold font-label bg-blue-600 text-white shadow-2xs">
            <BadgeCheck size={13} />
            <span className="truncate max-w-35">{selectedOption.full_name}</span>
          </span>
        )}
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
            isOpen
              ? 'bg-blue-100 text-blue-600 rotate-180'
              : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
          }`}
        >
          <ChevronDown size={16} />
        </div>
      </div>
    </button>

    {isOpen && (
      <div className="pt-2 pb-2 px-1 space-y-2.5 animate-in fade-in duration-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {category.options.map((opt) => {
            const badge = getCourierBadge(opt.courier_name);
            return (
              <ShippingOptionCard
                key={opt.full_name || `${opt.courier_name}-${opt.service_name}`}
                option={opt}
                isSelected={isOptionSelected(opt)}
                onSelect={() => onSelectOption(opt)}
                badgeText={badge.text}
                badgeColor={badge.color}
              />
            );
          })}
        </div>
      </div>
    )}
  </div>
);

// ── 3. Komponen Utama: ShippingMethod (Dumb Presentational) ──
export const ShippingMethod: React.FC<ShippingMethodProps> = ({
  courier,
  setCourier,
  options = [],
  onSelectOption,
  loading = false,
  storeConfigured = true,
  originInfo = null,
  shippingNotice = null,
}) => {
  const {
    categories,
    openCategories,
    toggleCategory,
    isOptionSelected,
    handleSelectOption,
    getSelectedOptionForCategory,
  } = useShippingMethod({
    courier,
    setCourier,
    options,
    onSelectOption,
  });

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div className="flex flex-col items-start justify-start gap-1">
          <h2 className="text-base font-extrabold font-headline text-gray-900">
            2. Opsi Pengiriman
          </h2>
          <p className="text-[11px] text-gray-400 font-body">
            Pilih kurir dan estimasi kecepatan pengiriman pesanan Anda
          </p>
        </div>

        {storeConfigured && originInfo?.city && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-[11px] font-bold">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>
              Dikirim dari {originInfo.store_name ? `${originInfo.store_name} (` : ''}
              {originInfo.city}
              {originInfo.postal_code ? ` ${originInfo.postal_code}` : ''}
              {originInfo.store_name ? ')' : ''}
              {originInfo.distance_km !== null && originInfo.distance_km !== undefined
                ? ` • ~${originInfo.distance_km} km terdekat`
                : ''}
            </span>
          </span>
        )}
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-gray-500 font-label flex items-center justify-center gap-2">
          <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span>Menghitung tarif ongkos kirim resmi...</span>
        </div>
      ) : !storeConfigured || categories.length === 0 ? (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 text-xs">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Opsi pengiriman belum tersedia</p>
            <p className="text-[11px] text-amber-800 mt-0.5">
              {shippingNotice ||
                'Alamat asal toko / gudang pengiriman belum diatur oleh admin. Silakan atur Store Address di Pengaturan Akun Admin.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-gray-150">
          {categories.map((cat) => (
            <ShippingCategorySection
              key={cat.id}
              category={cat}
              isOpen={openCategories.includes(cat.id)}
              onToggle={toggleCategory}
              selectedOption={getSelectedOptionForCategory(cat)}
              isOptionSelected={isOptionSelected}
              onSelectOption={handleSelectOption}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShippingMethod;
