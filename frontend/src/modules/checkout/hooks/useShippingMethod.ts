import { useState, useEffect, useMemo, useCallback } from 'react';
import { ShippingOption, ShippingCategory } from '../../../types';
import { categorizeShippingOptions, getCourierBadge } from '../constants';

interface UseShippingMethodParams {
  courier: string;
  setCourier: (courier: string) => void;
  options?: ShippingOption[];
  onSelectOption?: (option: ShippingOption) => void;
}

export const useShippingMethod = ({
  courier,
  setCourier,
  options = [],
  onSelectOption,
}: UseShippingMethodParams) => {
  const categories = useMemo(() => categorizeShippingOptions(options), [options]);

  const findCategoryByCourier = useCallback(
    (cName: string) => {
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
    },
    [categories]
  );

  const [openCategories, setOpenCategories] = useState<string[]>([
    findCategoryByCourier(courier),
  ]);

  useEffect(() => {
    const parentCat = findCategoryByCourier(courier);
    setOpenCategories((prev) => (prev.includes(parentCat) ? prev : [...prev, parentCat]));
  }, [courier, findCategoryByCourier]);

  const toggleCategory = useCallback((catId: string) => {
    setOpenCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  }, []);

  const isOptionSelected = useCallback(
    (opt: ShippingOption) => {
      const full = opt.full_name || `${opt.courier_name} ${opt.service_name}`;
      return (
        courier.toLowerCase() === full.toLowerCase() ||
        courier.toLowerCase() === (opt.full_name || '').toLowerCase()
      );
    },
    [courier]
  );

  const handleSelectOption = useCallback(
    (opt: ShippingOption) => {
      const chosenName = opt.full_name || `${opt.courier_name} ${opt.service_name}`;
      setCourier(chosenName);
      if (onSelectOption) {
        onSelectOption(opt);
      }
    },
    [setCourier, onSelectOption]
  );

  const getSelectedOptionForCategory = useCallback(
    (category: ShippingCategory) => {
      return category.options.find(isOptionSelected) || null;
    },
    [isOptionSelected]
  );

  return {
    categories,
    openCategories,
    toggleCategory,
    isOptionSelected,
    handleSelectOption,
    getSelectedOptionForCategory,
    getCourierBadge,
  };
};

export default useShippingMethod;
