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

export interface PriceRangeItem {
  label: string;
  min?: number;
  max?: number;
}

export interface CatalogHeaderProps {
  isNewArrivals: boolean;
  activeCollection: string | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFilterCount: number;
  onOpenMobileFilter: () => void;
  topCategories: string[];
  selectedTopCategory: string;
  onSelectTopCategory: (cat: string) => void;
  onResetCollection: () => void;
}

export interface FilterSidebarProps {
  activeFilterCount: number;
  onResetFilters: () => void;
  genders: string[];
  selectedGenders: string[];
  onToggleGender: (gender: string) => void;
  brands: string[];
  selectedBrands: string[];
  onToggleBrand: (brand: string) => void;
  priceRanges: PriceRangeItem[];
  selectedPriceRange: string;
  onSelectPriceRange: (rangeLabel: string) => void;
}

export interface MobileFilterDrawerProps {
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
  priceRanges: PriceRangeItem[];
  selectedPriceRange: string;
  onSelectPriceRange: (rangeLabel: string) => void;
}

export interface CatalogEmptyStateProps {
  onResetFilters: () => void;
}
