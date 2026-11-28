import { PriceRangeItem } from '../../../types';

export const genders = ['Man', 'Woman', 'Children'];

export const brandsList = ['Nike', 'Adidas', 'Reebok', 'Hoka', 'Converse', 'Nineten'];

export const priceRanges: PriceRangeItem[] = [
  { label: 'Under Rp 500rb', max: 500000 },
  { label: 'Rp 500rb - Rp 1.5jt', min: 500000, max: 1500000 },
  { label: 'Rp 1.5jt - Rp 3jt', min: 1500000, max: 3000000 },
  { label: 'Over Rp 3jt', min: 3000000 },
];
