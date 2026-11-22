import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../services/catalogApi';
import { mockProducts, topCategories, genders, brandsList, priceRanges, colorsList, materialsList, solesList } from '../constants/catalogOptions';
import { Product } from '../../../types';

export const useProductCatalog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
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
  const [selectedGenders, setSelectedGenders] = useState<string[]>(
    categoryParam === 'man' ? ['Man'] : categoryParam === 'girl' ? ['Woman'] : categoryParam === 'kids' ? ['Children'] : []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    categoryParam === 'brand' ? ['Nike'] : []
  );
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedSoles, setSelectedSoles] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch product list (meneruskan filter new-arrivals jika aktif)
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getProducts(1, 100, isNewArrivals ? 'new-arrivals' : undefined)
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
  }, [isNewArrivals]);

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

  // Filtering products logic
  const filteredProducts = useMemo(() => {
    let listToFilter = apiProducts;

    // Filter New Arrivals: Produk yang di-create dalam 7 hari terakhir
    if (isNewArrivals) {
      const now = Date.now();
      const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
      listToFilter = listToFilter.filter((product: any) => {
        if (!product.created_at) return false;
        const createdAtTime = new Date(product.created_at).getTime();
        return (now - createdAtTime) <= sevenDaysInMs;
      });
      // Urutkan dari produk terbaru
      listToFilter = [...listToFilter].sort((a: any, b: any) => {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    }

    // Filter Collection (Running, Lifestyle, Training, Basketball)
    if (activeCollection) {
      const col = activeCollection.toLowerCase();
      listToFilter = listToFilter.filter((product: any) => {
        const name = (product.name || '').toLowerCase();
        const desc = (product.description || '').toLowerCase();
        const cat = (product.category || product.Category?.name || product.categories?.name || '').toLowerCase();

        if (col === 'running') {
          return name.includes('run') || desc.includes('run') || cat.includes('run') || cat.includes('athletic');
        }
        if (col === 'lifestyle') {
          return (
            cat.includes('sneaker') ||
            cat.includes('casual') ||
            name.includes('street') ||
            name.includes('retro') ||
            name.includes('low') ||
            name.includes('slip') ||
            desc.includes('streetwear') ||
            desc.includes('casual') ||
            desc.includes('everyday')
          );
        }
        if (col === 'training') {
          return (
            name.includes('train') ||
            name.includes('gym') ||
            name.includes('workout') ||
            desc.includes('train') ||
            desc.includes('gym') ||
            desc.includes('workout') ||
            desc.includes('squat') ||
            cat.includes('athletic')
          );
        }
        if (col === 'basketball') {
          return name.includes('basket') || desc.includes('basket') || desc.includes('court') || desc.includes('pivot');
        }
        return name.includes(col) || cat.includes(col) || desc.includes(col);
      });
    }

    // Filter Category Param (e.g. from CategorySection: sneakers-kasual, boots, athletic, heels-flats, formal)
    if (categoryParam && !['man', 'girl', 'kids', 'brand'].includes(categoryParam.toLowerCase())) {
      const catQuery = categoryParam.toLowerCase();
      listToFilter = listToFilter.filter((product: any) => {
        const prodCat = (product.category || product.Category?.name || product.categories?.name || '').toLowerCase();
        const prodSlug = (product.categories?.slug || '').toLowerCase();
        const prodName = (product.name || '').toLowerCase();
        if (catQuery.includes('sneaker')) return prodCat.includes('sneaker') || prodCat.includes('casual') || prodSlug.includes('sneaker') || prodName.includes('street') || prodName.includes('runner');
        if (catQuery.includes('boot')) return prodCat.includes('boot') || prodSlug.includes('boot') || prodName.includes('boot') || prodName.includes('chelsea');
        if (catQuery.includes('athletic')) return prodCat.includes('athletic') || prodCat.includes('sport') || prodSlug.includes('athletic') || prodName.includes('runner') || prodName.includes('trainer') || prodName.includes('basket');
        if (catQuery.includes('formal')) return prodCat.includes('formal') || prodSlug.includes('formal') || prodName.includes('oxford') || prodName.includes('derby');
        if (catQuery.includes('heel') || catQuery.includes('flat')) return prodCat.includes('heel') || prodSlug.includes('heel') || prodName.includes('heel') || prodName.includes('flat');
        return prodCat.includes(catQuery) || prodSlug.includes(catQuery) || prodName.includes(catQuery);
      });
    }

    return listToFilter.filter((product: any) => {
      // Top Category
      if (selectedTopCategory !== 'All Product') {
        const topCat = selectedTopCategory.toLowerCase();
        const prodCatName = (
          product.category ||
          product.Category?.name ||
          product.categories?.name ||
          ''
        ).toLowerCase();
        const prodCatSlug = (
          product.categories?.slug ||
          product.Category?.slug ||
          ''
        ).toLowerCase();
        const prodName = (product.name || '').toLowerCase();
        const prodDesc = (product.description || '').toLowerCase();
        const catId = Number(product.category_id);

        if (topCat === 'limited edition') {
          const isLimited =
            prodName.includes('limited') ||
            prodDesc.includes('limited') ||
            prodName.includes('dunk') ||
            prodName.includes('samba') ||
            prodName.includes('retro') ||
            prodName.includes('vintage') ||
            prodName.includes('ekiden') ||
            Number(product.price) >= 1500000;
          if (!isLimited) return false;
        } else if (topCat === 'sneakers') {
          const isSneaker =
            catId === 1 ||
            prodCatName.includes('sneaker') ||
            prodCatSlug.includes('sneaker') ||
            prodName.includes('low') ||
            prodName.includes('high') ||
            prodName.includes('runner') ||
            prodName.includes('street') ||
            prodName.includes('samba') ||
            prodName.includes('dunk') ||
            prodName.includes('club c') ||
            prodName.includes('chuck') ||
            prodName.includes('clifton') ||
            prodName.includes('ekiden') ||
            prodDesc.includes('sneaker');
          if (!isSneaker) return false;
        } else if (topCat === 'boots') {
          const isBoot =
            catId === 2 ||
            prodCatName.includes('boot') ||
            prodCatSlug.includes('boot') ||
            prodName.includes('boot') ||
            prodName.includes('chelsea') ||
            prodName.includes('chukka');
          if (!isBoot) return false;
        } else if (topCat.includes('formal') || topCat.includes('loafer')) {
          const isFormal =
            catId === 4 ||
            prodCatName.includes('formal') ||
            prodCatSlug.includes('formal') ||
            prodName.includes('oxford') ||
            prodName.includes('derby') ||
            prodName.includes('loafer') ||
            prodName.includes('monk') ||
            prodName.includes('dress');
          if (!isFormal) return false;
        } else if (topCat.includes('sport') || topCat.includes('running') || topCat.includes('athletic')) {
          const isSport =
            catId === 3 ||
            prodCatName.includes('athletic') ||
            prodCatName.includes('sport') ||
            prodCatSlug.includes('athletic') ||
            prodName.includes('run') ||
            prodName.includes('speed') ||
            prodName.includes('cloud') ||
            prodName.includes('clifton') ||
            prodName.includes('ekiden') ||
            prodName.includes('trainer') ||
            prodName.includes('matrix');
          if (!isSport) return false;
        } else if (topCat.includes('basket')) {
          const isBasket =
            prodName.includes('basket') ||
            prodDesc.includes('basket') ||
            prodName.includes('pivot') ||
            prodName.includes('fastbreak');
          if (!isBasket) return false;
        } else if (topCat.includes('slip') || topCat.includes('slipper')) {
          const isSlip =
            prodName.includes('slip') ||
            prodName.includes('flat') ||
            prodDesc.includes('slip') ||
            prodCatName.includes('flat') ||
            prodCatSlug.includes('flat');
          if (!isSlip) return false;
        } else if (topCat.includes('casual')) {
          const isCasual =
            catId === 1 ||
            prodName.includes('casual') ||
            prodName.includes('street') ||
            prodName.includes('samba') ||
            prodName.includes('dunk') ||
            prodName.includes('retro');
          if (!isCasual) return false;
        } else {
          const match =
            prodCatName.includes(topCat) ||
            prodCatSlug.includes(topCat) ||
            prodName.includes(topCat) ||
            prodDesc.includes(topCat);
          if (!match) return false;
        }
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = product.name?.toLowerCase().includes(q);
        const brandMatch = (product.brand || product.Brand?.name || '').toLowerCase().includes(q);
        const descMatch = (product.description || '').toLowerCase().includes(q);
        if (!nameMatch && !brandMatch && !descMatch) return false;
      }

      // Gender
      if (selectedGenders.length > 0) {
        const pGender = (product.gender || '').toLowerCase();
        const pName = (product.name || '').toLowerCase();
        const matchesGender = selectedGenders.some((g) => {
          const targetG = g.toLowerCase();
          if (targetG === 'man') {
            return pGender === 'men' || pGender === 'unisex' || pName.includes('men') || (!pName.includes('women') && !pName.includes('girl'));
          }
          if (targetG === 'woman') {
            return pGender === 'women' || pGender === 'unisex' || pName.includes('women') || pName.includes('girl') || pName.includes('heels');
          }
          if (targetG === 'children') {
            return pGender === 'kids' || pName.includes('kid') || pName.includes('child');
          }
          return pGender === targetG;
        });
        if (!matchesGender) return false;
      }

      // Brand
      if (selectedBrands.length > 0) {
        const pName = (product.name || '').toLowerCase();
        const pBrand = (product.brand || product.Brand?.name || '').toLowerCase();
        const matchesBrand = selectedBrands.some((brand) => {
          const b = brand.toLowerCase();
          if (b.includes('reebok') || b.includes('reebook')) {
            return (
              pBrand.includes('reebok') ||
              pBrand.includes('reebook') ||
              pName.includes('reebok') ||
              pName.includes('reebook')
            );
          }
          if (b.includes('nineten')) {
            return (
              pBrand.includes('nineten') ||
              pBrand.includes('910') ||
              pName.includes('nineten') ||
              pName.includes('910')
            );
          }
          return pBrand.includes(b) || pName.includes(b);
        });

        if (!matchesBrand) return false;
      }

      // Price Range
      if (selectedPriceRange) {
        const range = priceRanges.find((r) => r.label === selectedPriceRange);
        if (range) {
          const price = product.price || 0;
          if (range.min !== undefined && price < range.min) return false;
          if (range.max !== undefined && price > range.max) return false;
        }
      }

      // Color
      if (selectedColors.length > 0) {
        const pColor = product.color || 'White';
        if (!selectedColors.includes(pColor)) return false;
      }

      // Material
      if (selectedMaterials.length > 0) {
        const pMat = product.material || 'Real Skin';
        if (!selectedMaterials.includes(pMat)) return false;
      }

      // Sole
      if (selectedSoles.length > 0) {
        const pSole = product.sole || 'Rubber Sole';
        if (!selectedSoles.includes(pSole)) return false;
      }

      return true;
    });
  }, [
    apiProducts,
    isNewArrivals,
    activeCollection,
    categoryParam,
    selectedTopCategory,
    searchQuery,
    selectedGenders,
    selectedBrands,
    selectedPriceRange,
    selectedColors,
    selectedMaterials,
    selectedSoles,
  ]);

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
      colorsList,
      materialsList,
      solesList,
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
