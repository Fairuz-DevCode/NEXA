export interface VoucherItem {
  id: number;
  code: string;
  desc: string;
  type: string;
  discount: string;
  used: string;
  progress: number;
  period: string;
  active: boolean;
}

export const INITIAL_VOUCHERS: VoucherItem[] = [
  {
    id: 1,
    code: 'STRT30',
    desc: 'App Exclusive Drop',
    type: 'Persentase (%)',
    discount: '30% (Max 500rb)',
    used: '620 / 800',
    progress: 77.5,
    period: '1 Sep 2026 – 30 Sep 2026',
    active: true,
  },
  {
    id: 2,
    code: 'VIPFREESHIP',
    desc: 'Tier Obsidian Members',
    type: 'Ongkir Gratis',
    discount: 'Flat Rp 100.000',
    used: '189 / Tak Terbatas',
    progress: 45,
    period: 'Permanen (Always On)',
    active: true,
  },
  {
    id: 3,
    code: 'SUNBURSTFLAT',
    desc: 'End of Season Clearance',
    type: 'Nominal Tetap',
    discount: 'Rp 250.000',
    used: '100 / 100 (Full)',
    progress: 100,
    period: '1 Ags – 15 Ags 2026 (Expired)',
    active: false,
  },
];

export const INITIAL_NEW_VOUCHER_FORM = {
  code: '',
  desc: '',
  type: 'Persentase (%)',
  discount: '',
  quota: '',
  period: '',
};
