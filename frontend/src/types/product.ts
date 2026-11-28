export interface Product {
  id: number | string;
  name: string;
  description?: string;
  price: number;
  oldPrice?: number;
  stock?: number;
  category_id?: number | string;
  category?: string;
  img_url?: string;
  image_url?: string;
  image?: string;
  sub?: string;
  rating?: number;
  gender?: string;
  brand?: string;
  color?: string;
  material?: string;
  sole?: string;
  is_popular?: boolean;
}

export interface ProductMeta {
  name?: string;
  img_url?: string;
  price?: number;
  size?: string;
}

export interface ProductCardProps {
  product: Product;
  pageBg?: string;
}

export interface WishlistItem {
  id: number;
  product_id: number;
  name: string;
  slug: string;
  price: number;
  img_url: string;
  category_name?: string;
}

export interface Category {
  id: number | string;
  name: string;
  img_url?: string;
}

export interface CatalogFilterState {
  selectedTopCategory: string;
  selectedGenders: string[];
  selectedBrands: string[];
  selectedPriceRange: string;
  selectedColors: string[];
  selectedMaterials: string[];
  selectedSoles: string[];
  searchQuery: string;
}
