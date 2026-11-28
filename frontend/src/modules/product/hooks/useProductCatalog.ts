import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../services/productApi';
import { topCategories } from '../constants/catalogHeaderConstants';
import {
  genders,
  brandsList,
  priceRanges,
} from '../constants/filterSidebarConstants';
import { Product } from '../../../types';

// ============================================================================
// 1. HELPER FUNCTIONS
// ============================================================================

const getInitialGenders = (categoryParam: string | null): string[] => {
  const cat = categoryParam?.toLowerCase();
  if (cat === 'man') return ['Man'];
  if (cat === 'girl') return ['Woman'];
  if (cat === 'kids') return ['Children'];
  return [];
};

const getInitialBrands = (categoryParam: string | null): string[] => {
  return categoryParam?.toLowerCase() === 'brand' ? [...brandsList] : [];
};

// ============================================================================
// 2. MAIN CATALOG PAGE HOOK: useProductCatalog
// ============================================================================

export const useProductCatalog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParamsKey = searchParams.toString();
  const categoryParam = searchParams.get('category');
  const filterParam = searchParams.get('filter');
  const collectionParam = searchParams.get('collection');
  const isNewArrivals = filterParam === 'new-arrivals' || searchParams.get('newArrivals') === 'true';
  const activeCollection = collectionParam
    ? collectionParam.charAt(0).toUpperCase() + collectionParam.slice(1).toLowerCase()
    : null;

  const [apiProducts, setApiProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  // Filter States
  const [selectedTopCategory, setSelectedTopCategory] = useState('All Product');
  const [selectedGenders, setSelectedGenders] = useState<string[]>(() =>
    getInitialGenders(categoryParam)
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() =>
    getInitialBrands(categoryParam)
  );
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedSoles, setSelectedSoles] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');

  // Sinkronkan filter ketika user berpindah tab Shop / New Arrivals / Collections atau search dari Home di Navbar
  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey);
    const nextCategory = params.get('category');

    setSelectedTopCategory('All Product');
    setSelectedGenders(getInitialGenders(nextCategory));
    setSelectedBrands(getInitialBrands(nextCategory));
    setSelectedPriceRange('');
    setSelectedColors([]);
    setSelectedMaterials([]);
    setSelectedSoles([]);
    setSearchQuery(params.get('search') || '');
  }, [searchParamsKey]);

  // Hitung rentang harga aktif
  const activePriceRange = priceRanges.find((r) => r.label === selectedPriceRange);

  // Normalisasi gender untuk query database (men, women, kids)
  const activeGender =
    selectedGenders.length > 0
      ? selectedGenders[0].toLowerCase() === 'man'
        ? 'men'
        : selectedGenders[0].toLowerCase() === 'woman'
        ? 'women'
        : selectedGenders[0].toLowerCase() === 'children'
        ? 'kids'
        : selectedGenders[0].toLowerCase()
      : undefined;

  // Tentukan kategori aktif untuk query database
  const activeCategory =
    selectedTopCategory !== 'All Product'
      ? selectedTopCategory
      : categoryParam && !['man', 'girl', 'kids', 'brand'].includes(categoryParam.toLowerCase())
      ? categoryParam
      : undefined;

  // Server-Side Fetching: Database yang memfilter kategori, gender, harga, dan search!
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    getProducts({
      page: 1,
      limit: 100,
      filter: isNewArrivals ? 'new-arrivals' : undefined,
      category: activeCategory,
      gender: activeGender,
      minPrice: activePriceRange?.min,
      maxPrice: activePriceRange?.max,
      search: searchQuery.trim() || undefined,
    })
      .then((data) => {
        if (isMounted) {
          const list = data?.products || (Array.isArray(data) ? data : []);
          setApiProducts(list);
        }
      })
      .catch((err) => {
        console.error('Gagal mengambil data produk dari server:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [
    isNewArrivals,
    activeCategory,
    activeGender,
    activePriceRange?.min,
    activePriceRange?.max,
    searchQuery,
  ]);

  const toggleGender = (gender: string) => {
    setSelectedGenders((prev) =>
      prev.includes(gender) ? prev.filter((g) => g !== gender) : [...prev, gender]
    );
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const toggleColor = (colorName: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorName) ? prev.filter((c) => c !== colorName) : [...prev, colorName]
    );
  };

  const toggleMaterial = (mat: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
  };

  const toggleSole = (sole: string) => {
    setSelectedSoles((prev) =>
      prev.includes(sole) ? prev.filter((s) => s !== sole) : [...prev, sole]
    );
  };

  const resetFilters = () => {
    setSelectedTopCategory('All Product');
    setSelectedGenders([]);
    setSelectedBrands([]);
    setSelectedPriceRange('');
    setSelectedColors([]);
    setSelectedMaterials([]);
    setSelectedSoles([]);
    setSearchQuery('');
    setSearchParams({});
  };

  const toggleFavorite = (productId: string | number) => {
    setFavorites((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  // Client-Side Filter ringan untuk atribut tambahan (Brand, Warna, Bahan, Sol)
  const filteredProducts = useMemo(() => {
    return apiProducts.filter((product) => {
      // Filter Brand
      if (selectedBrands.length > 0) {
        const pName = (product.name || '').toLowerCase();
        const pBrand = (product.brand || (product as any).Brand?.name || '').toLowerCase();
        const matchesBrand = selectedBrands.some((b) => {
          const brandLower = b.toLowerCase();
          return pBrand.includes(brandLower) || pName.includes(brandLower);
        });
        if (!matchesBrand) return false;
      }

      // Filter Warna
      if (selectedColors.length > 0 && !selectedColors.includes(product.color || 'White')) {
        return false;
      }

      // Filter Bahan
      if (selectedMaterials.length > 0 && !selectedMaterials.includes(product.material || 'Real Skin')) {
        return false;
      }

      // Filter Sol
      if (selectedSoles.length > 0 && !selectedSoles.includes(product.sole || 'Rubber Sole')) {
        return false;
      }

      return true;
    });
  }, [apiProducts, selectedBrands, selectedColors, selectedMaterials, selectedSoles]);

  const activeFilterCount =
    (isNewArrivals ? 1 : 0) +
    (activeCollection ? 1 : 0) +
    (categoryParam && !['man', 'girl', 'kids', 'brand'].includes(categoryParam.toLowerCase()) ? 1 : 0) +
    (selectedTopCategory !== 'All Product' ? 1 : 0) +
    selectedGenders.length +
    selectedBrands.length +
    (selectedPriceRange ? 1 : 0) +
    selectedColors.length +
    selectedMaterials.length +
    selectedSoles.length +
    (searchQuery ? 1 : 0);

  return {
    products: filteredProducts,
    loading,
    isNewArrivals,
    activeCollection,
    isMobileFilterOpen,
    setIsMobileFilterOpen,
    favorites,
    activeFilterCount,
    filters: {
      selectedTopCategory,
      selectedGenders,
      selectedBrands,
      selectedPriceRange,
      selectedColors,
      selectedMaterials,
      selectedSoles,
      searchQuery,
    },
    options: {
      topCategories,
      genders,
      brandsList,
      priceRanges,
    },
    handlers: {
      setSelectedTopCategory,
      toggleGender,
      toggleBrand,
      setSelectedPriceRange,
      toggleColor,
      toggleMaterial,
      toggleSole,
      setSearchQuery,
      resetFilters,
      toggleFavorite,
    },
  };
};

export default useProductCatalog;
