import categorySneakers from '../../../assets/img/categories-sneakers.webp';
import categoryFormal from '../../../assets/img/category-formal.webp';
import categoryBoots from '../../../assets/img/category-boots.webp';
import categoryHeels from '../../../assets/img/category-heels.webp';
import categoryAtletic from '../../../assets/img/category-athletic.webp';

export interface CategoryItem {
  id: number;
  name: string;
  tagline: string;
  image: string;
  slug: string;
  itemCount: string;
}

export const BASE_CATEGORIES: CategoryItem[] = [
  {
    id: 1,
    name: 'Sneakers & Kasual',
    tagline: 'Gaya streetwear santai & siluet ikonik harian',
    image: categorySneakers,
    slug: 'sneakers-kasual',
    itemCount: '24+ Koleksi',
  },
  {
    id: 2,
    name: 'Formal & Dress Shoes',
    tagline: 'Siluet klasik oxford & derby berkelas resmi',
    image: categoryFormal,
    slug: 'formal-dress-shoes',
    itemCount: '18+ Koleksi',
  },
  {
    id: 3,
    name: 'Boots',
    tagline: 'Tangguh, berkarakter & tahan segala cuaca',
    image: categoryBoots,
    slug: 'boots',
    itemCount: '12+ Koleksi',
  },
  {
    id: 4,
    name: 'Heels & Flats',
    tagline: 'Sentuhan anggun modern & proporsional harian',
    image: categoryHeels,
    slug: 'heels-flats',
    itemCount: '15+ Koleksi',
  },
  {
    id: 5,
    name: 'Athletic',
    tagline: 'Performa responsif untuk lari & latihan dinamis',
    image: categoryAtletic,
    slug: 'athletic',
    itemCount: '20+ Koleksi',
  },
];

export const MARQUEE_ITEMS = [
  ...BASE_CATEGORIES.map((cat) => ({ ...cat, uid: `a-${cat.id}` })),
  ...BASE_CATEGORIES.map((cat) => ({ ...cat, uid: `b-${cat.id}` })),
];
