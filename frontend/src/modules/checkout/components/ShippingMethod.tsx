import React, { useState, useEffect } from 'react';
import {
  Truck,
  Zap,
  Clock,
  PackageCheck,
  ChevronDown,
  CheckCircle2,
  BadgeCheck,
  ShieldCheck,
} from 'lucide-react';

export interface ShippingOption {
  courier_code?: string;
  courier_name: string;
  service_code?: string;
  service_name: string;
  full_name: string;
  price: number;
  duration?: string;
  description?: string;
  shipping_type?: string;
}

interface ShippingMethodProps {
  courier: string;
  setCourier: (courier: string) => void;
  options?: ShippingOption[];
  onSelectOption?: (option: ShippingOption) => void;
  loading?: boolean;
}

interface ShippingCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  badge?: string;
  options: ShippingOption[];
}

export const ShippingMethod: React.FC<ShippingMethodProps> = ({
  courier,
  setCourier,
  options = [],
  onSelectOption,
  loading = false,
}) => {
  // Brand colors helper for courier badge
  const getCourierBadge = (courierName: string) => {
    const c = courierName.toLowerCase();
    if (c.includes('jne')) return { text: 'JNE', color: 'bg-blue-600 text-white' };
    if (c.includes('sicepat')) return { text: 'SICEPAT', color: 'bg-red-600 text-white' };
    if (c.includes('j&t') || c.includes('jnt')) return { text: 'J&T', color: 'bg-rose-600 text-white' };
    if (c.includes('anteraja')) return { text: 'ANTERAJA', color: 'bg-fuchsia-700 text-white' };
    if (c.includes('gosend')) return { text: 'GOSEND', color: 'bg-emerald-600 text-white' };
    if (c.includes('grab')) return { text: 'GRAB', color: 'bg-green-600 text-white' };
    if (c.includes('tiki')) return { text: 'TIKI', color: 'bg-indigo-700 text-white' };
    if (c.includes('pos')) return { text: 'POS', color: 'bg-amber-600 text-white' };
    return { text: courierName.slice(0, 7).toUpperCase(), color: 'bg-gray-800 text-white' };
  };

  // Curated Fallback Options if API options are minimal
  const defaultRegularOptions: ShippingOption[] = [
    {
      courier_name: 'SiCepat',
      service_name: 'Reguler',
      full_name: 'SiCepat Reguler',
      price: 14000,
      duration: '2-3 hari',
      shipping_type: 'regular',
    },
    {
      courier_name: 'JNE',
      service_name: 'Reguler',
      full_name: 'JNE Reguler',
      price: 19000,
      duration: '1-2 hari',
      shipping_type: 'regular',
    },
    {
      courier_name: 'J&T Express',
      service_name: 'EZ',
      full_name: 'J&T Express EZ',
      price: 20000,
      duration: '1-3 hari',
      shipping_type: 'regular',
    },
    {
      courier_name: 'Anteraja',
      service_name: 'Reguler',
      full_name: 'Anteraja Reguler',
      price: 15000,
      duration: '2-4 hari',
      shipping_type: 'regular',
    },
  ];

  const defaultNextDayOptions: ShippingOption[] = [
    {
      courier_name: 'JNE',
      service_name: 'YES (Yakin Esok Sampai)',
      full_name: 'JNE YES',
      price: 28000,
      duration: '1 hari',
      shipping_type: 'next_day',
    },
    {
      courier_name: 'SiCepat',
      service_name: 'BEST (Besok Sampai Tujuan)',
      full_name: 'SiCepat BEST',
      price: 24000,
      duration: '1 hari',
      shipping_type: 'next_day',
    },
    {
      courier_name: 'TIKI',
      service_name: 'ONS (Over Night Service)',
      full_name: 'TIKI ONS',
      price: 27000,
      duration: '1 hari',
      shipping_type: 'next_day',
    },
  ];

  const defaultInstantOptions: ShippingOption[] = [
    {
      courier_name: 'GoSend',
      service_name: 'Instant (1-2 Jam)',
      full_name: 'GoSend Instant',
      price: 32000,
      duration: '1-2 jam',
      shipping_type: 'instant',
    },
    {
      courier_name: 'GrabExpress',
      service_name: 'Instant',
      full_name: 'GrabExpress Instant',
      price: 30000,
      duration: '1-2 jam',
      shipping_type: 'instant',
    },
    {
      courier_name: 'GoSend',
      service_name: 'Same Day (6-8 Jam)',
      full_name: 'GoSend Same Day',
      price: 22000,
      duration: '6-8 jam',
      shipping_type: 'same_day',
    },
  ];

  const defaultCargoOptions: ShippingOption[] = [
    {
      courier_name: 'JNE',
      service_name: 'Trucking (JTR)',
      full_name: 'JNE Trucking (JTR)',
      price: 25000,
      duration: '3-5 hari',
      shipping_type: 'cargo',
    },
    {
      courier_name: 'SiCepat',
      service_name: 'Cargo (GOKIL)',
      full_name: 'SiCepat Cargo (GOKIL)',
      price: 23000,
      duration: '3-5 hari',
      shipping_type: 'cargo',
    },
    {
      courier_name: 'SiCepat',
      service_name: 'Halu (Hemat)',
      full_name: 'SiCepat Halu',
      price: 11000,
      duration: '3-6 hari',
      shipping_type: 'cargo',
    },
  ];

  // Distribute incoming API options or fallback options into categories
  const categorizeOptions = (): ShippingCategory[] => {
    const rawOptions = options && options.length > 0 ? options : [];

    const regList: ShippingOption[] = [];
    const nextList: ShippingOption[] = [];
    const instantList: ShippingOption[] = [];
    const cargoList: ShippingOption[] = [];

    rawOptions.forEach((opt) => {
      const name = (opt.service_name || opt.full_name || '').toLowerCase();
      const type = (opt.shipping_type || '').toLowerCase();

      if (type.includes('instant') || type.includes('same_day') || name.includes('instant') || name.includes('same day')) {
        instantList.push(opt);
      } else if (type.includes('express') || name.includes('yes') || name.includes('best') || name.includes('ons') || name.includes('next day')) {
        nextList.push(opt);
      } else if (type.includes('cargo') || type.includes('freight') || name.includes('trucking') || name.includes('jtr') || name.includes('gokil') || name.includes('halu') || name.includes('hemat')) {
        cargoList.push(opt);
      } else {
        regList.push(opt);
      }
    });

    return [
      {
        id: 'regular',
        title: 'Layanan Reguler (Standar 2-4 Hari)',
        subtitle: 'SiCepat, JNE, J&T Express, Anteraja',
        icon: Truck,
        badge: 'Paling Populer',
        options: regList.length > 0 ? regList : defaultRegularOptions,
      },
      {
        id: 'next_day',
        title: 'Layanan Next Day & Kilat (1 Hari Sampai)',
        subtitle: 'JNE YES, SiCepat BEST, TIKI ONS',
        icon: Zap,
        badge: 'Cepat & Prioritas',
        options: nextList.length > 0 ? nextList : defaultNextDayOptions,
      },
      {
        id: 'instant',
        title: 'Layanan Instant & Same Day (Tiba Hari Ini)',
        subtitle: 'GoSend Instant, GrabExpress Instant, Same Day',
        icon: Clock,
        badge: 'Tiba Hari Ini',
        options: instantList.length > 0 ? instantList : defaultInstantOptions,
      },
      {
        id: 'cargo',
        title: 'Layanan Kargo & Hemat (Ekonomis)',
        subtitle: 'JNE Trucking, SiCepat GOKIL, SiCepat Halu',
        icon: PackageCheck,
        badge: 'Hemat Ongkir',
        options: cargoList.length > 0 ? cargoList : defaultCargoOptions,
      },
    ];
  };

  const categories = categorizeOptions();

  // Helper: find which category contains selected courier
  const findCategoryByCourier = (cName: string) => {
    for (const cat of categories) {
      if (
        cat.options.some(
          (opt) =>
            opt.full_name?.toLowerCase() === cName?.toLowerCase() ||
            cName?.toLowerCase().includes(opt.courier_name?.toLowerCase())
        )
      ) {
        return cat.id;
      }
    }
    return 'regular';
  };

  // State: Set of open categories (FAQ Accordion style)
  const [openCategories, setOpenCategories] = useState<string[]>([findCategoryByCourier(courier)]);

  // If courier changes externally, ensure its category is expanded
  useEffect(() => {
    const parentCat = findCategoryByCourier(courier);
    setOpenCategories((prev) => (prev.includes(parentCat) ? prev : [...prev, parentCat]));
  }, [courier]);

  const toggleCategory = (catId: string) => {
    setOpenCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const isOptionSelected = (opt: ShippingOption) => {
    return (
      courier.toLowerCase() === (opt.full_name || '').toLowerCase() ||
      courier.toLowerCase() === `${opt.courier_name} ${opt.service_name}`.toLowerCase()
    );
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-5">
      {/* Header Section */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2.5">
          <Truck className="w-5 h-5 text-gray-900 shrink-0" />
          <div>
            <h2 className="text-base font-extrabold font-headline text-gray-900">
              2. Opsi Pengiriman
            </h2>
            <p className="text-[11px] text-gray-400 font-body">
              Pilih kurir dan estimasi kecepatan pengiriman pesanan Anda
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-label font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span>Biteship Partner Resmi</span>
        </span>
      </div>

      {loading ? (
        <div className="py-8 text-center text-xs text-gray-500 font-label flex items-center justify-center gap-2">
          <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span>Menghitung tarif ongkos kirim resmi...</span>
        </div>
      ) : (
        /* Accordion List with Clean Dividing Lines (Garis Sekat) */
        <div className="divide-y divide-gray-150">
          {categories.map((cat) => {
            const isOpen = openCategories.includes(cat.id);
            const selectedOption = cat.options.find((opt) => isOptionSelected(opt));
            const Icon = cat.icon;

            return (
              <div key={cat.id} className="py-3 first:pt-0 last:pb-0">
                {/* Accordion FAQ Header Button */}
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className="w-full py-2.5 px-1.5 flex items-center justify-between text-left transition-colors cursor-pointer rounded-xl hover:bg-gray-50/70 group"
                >
                  <div className="flex items-center gap-3.5 pr-2">
                    <div className="w-6 h-6 flex items-center justify-center shrink-0 text-gray-900">
                      <Icon size={20} className="text-gray-900" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xs sm:text-sm font-bold font-headline text-gray-900 group-hover:text-blue-600 transition-colors">
                          {cat.title}
                        </h3>
                        {cat.badge && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-label bg-gray-100 text-gray-700">
                            {cat.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 font-body mt-0.5 line-clamp-1">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 pl-2">
                    {selectedOption && (
                      <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold font-label bg-blue-600 text-white shadow-2xs">
                        <BadgeCheck size={13} />
                        <span className="truncate max-w-[140px]">{selectedOption.full_name}</span>
                      </span>
                    )}
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        isOpen ? 'bg-blue-100 text-blue-600 rotate-180' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                      }`}
                    >
                      <ChevronDown size={16} />
                    </div>
                  </div>
                </button>

                {/* Accordion Content: Cards inside Category */}
                {isOpen && (
                  <div className="pt-2 pb-2 px-1 space-y-2.5 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {cat.options.map((opt) => {
                        const isSelected = isOptionSelected(opt);
                        const badgeInfo = getCourierBadge(opt.courier_name);

                        return (
                          <button
                            key={opt.full_name || `${opt.courier_name}-${opt.service_name}`}
                            type="button"
                            onClick={() => {
                              const chosenName = opt.full_name || `${opt.courier_name} ${opt.service_name}`;
                              setCourier(chosenName);
                              if (onSelectOption) onSelectOption(opt);
                            }}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between gap-2.5 ${
                              isSelected
                                ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600 shadow-2xs'
                                : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-black font-headline tracking-wider shrink-0 shadow-2xs ${badgeInfo.color}`}
                                >
                                  {badgeInfo.text}
                                </span>
                                <span className="font-bold text-xs font-headline text-gray-900 truncate">
                                  {opt.service_name}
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
                              {opt.duration ? (
                                <span className="text-[10px] text-gray-500 font-medium inline-flex items-center gap-1">
                                  <Clock size={11} className="text-gray-400" />
                                  <span>{opt.duration}</span>
                                </span>
                              ) : (
                                <span className="text-[10px] text-gray-400">Reguler</span>
                              )}
                              <span className="text-xs sm:text-sm font-black text-gray-900 font-headline">
                                Rp {Number(opt.price || 0).toLocaleString('id-ID')}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Guarantee Footer Notice */}
      <div className="pt-3 border-t border-gray-100 flex items-center justify-between flex-wrap gap-2 text-[11px] text-gray-500 font-label">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Garansi paket aman dan pelacakan resi real-time terintegrasi.</span>
        </div>
        <span className="text-gray-400">Asuransi Streetwear NEXA</span>
      </div>
    </div>
  );
};

export default ShippingMethod;
