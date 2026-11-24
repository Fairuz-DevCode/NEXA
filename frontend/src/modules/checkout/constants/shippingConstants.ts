import { ShippingOption, ShippingCategory } from '../../../types';

export const DEFAULT_SHIPPING_COST = 19000;
export const DEFAULT_COURIER = 'JNE Reguler';

export const getCourierBadge = (courierName: string) => {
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

export const DEFAULT_REGULAR_OPTIONS: ShippingOption[] = [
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

export const DEFAULT_NEXT_DAY_OPTIONS: ShippingOption[] = [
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

export const DEFAULT_INSTANT_OPTIONS: ShippingOption[] = [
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

export const DEFAULT_CARGO_OPTIONS: ShippingOption[] = [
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

/**
 * Mengelompokkan daftar opsi kurir (dari Biteship API atau fallback) ke 4 kategori logistik
 */
export const categorizeShippingOptions = (options?: ShippingOption[]): ShippingCategory[] => {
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
    } else if (
      type.includes('cargo') ||
      type.includes('freight') ||
      name.includes('trucking') ||
      name.includes('jtr') ||
      name.includes('gokil') ||
      name.includes('halu') ||
      name.includes('hemat')
    ) {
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
      badge: 'Paling Populer',
      options: regList.length > 0 ? regList : DEFAULT_REGULAR_OPTIONS,
    },
    {
      id: 'next_day',
      title: 'Layanan Next Day & Kilat (1 Hari Sampai)',
      subtitle: 'JNE YES, SiCepat BEST, TIKI ONS',
      badge: 'Cepat & Prioritas',
      options: nextList.length > 0 ? nextList : DEFAULT_NEXT_DAY_OPTIONS,
    },
    {
      id: 'instant',
      title: 'Layanan Instant & Same Day (Tiba Hari Ini)',
      subtitle: 'GoSend Instant, GrabExpress Instant, Same Day',
      badge: 'Tiba Hari Ini',
      options: instantList.length > 0 ? instantList : DEFAULT_INSTANT_OPTIONS,
    },
    {
      id: 'cargo',
      title: 'Layanan Kargo & Hemat (Ekonomis)',
      subtitle: 'JNE Trucking, SiCepat GOKIL, SiCepat Halu',
      badge: 'Hemat Ongkir',
      options: cargoList.length > 0 ? cargoList : DEFAULT_CARGO_OPTIONS,
    },
  ];
};
