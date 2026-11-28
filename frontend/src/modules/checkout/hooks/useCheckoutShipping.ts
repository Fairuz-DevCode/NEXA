import { useState, useEffect, useMemo, useCallback } from 'react';
import { ShippingOption, ShippingCategory } from '../../../types';
import { calculateShippingCost } from '../services/checkoutApi';
import { DEFAULT_SHIPPING_COST, DEFAULT_COURIER, categorizeShippingOptions } from '../constants';

export const useCheckoutShipping = (selectedAddressId: number | string | null) => {
  const [shippingCost, setShippingCost] = useState(DEFAULT_SHIPPING_COST);
  const [courier, setCourier] = useState(DEFAULT_COURIER);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [storeConfigured, setStoreConfigured] = useState(true);
  const [originInfo, setOriginInfo] = useState<any>(null);
  const [shippingNotice, setShippingNotice] = useState<string | null>(null);

  useEffect(() => {
    if (selectedAddressId) {
      setLoadingShipping(true);
      calculateShippingCost({ address_id: selectedAddressId, courier })
        .then((res) => {
          if (res?.store_configured === false) {
            setStoreConfigured(false);
            setOriginInfo(null);
            setShippingOptions([]);
            setCourier('');
            setShippingCost(0);
            setShippingNotice(
              res?.message || 'Alamat asal toko belum diatur oleh admin.'
            );
            return;
          }

          setStoreConfigured(true);
          setOriginInfo(res?.origin || null);
          setShippingNotice(null);

          if (res?.options && res.options.length > 0) {
            setShippingOptions(res.options);
            const sorted = [...res.options]
              .filter((o: any) => o.shipping_type !== 'freight')
              .sort((a: any, b: any) => a.price - b.price);
            const bestOption = sorted[0] || res.options[0];
            if (bestOption) {
              setCourier(bestOption.full_name);
              setShippingCost(Number(bestOption.price));
            }
          } else if (res?.cost) {
            setShippingCost(Number(res.cost));
          }
        })
        .catch(() => {
          setShippingOptions([]);
          setShippingCost(0);
          setShippingNotice('Gagal menghitung ongkos kirim.');
        })
        .finally(() => {
          setLoadingShipping(false);
        });
    }
  }, [selectedAddressId]);

  const categories = useMemo(
    () => categorizeShippingOptions(shippingOptions),
    [shippingOptions]
  );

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
    setOpenCategories((prev) =>
      prev.includes(parentCat) ? prev : [...prev, parentCat]
    );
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

  const handleSelectOption = useCallback((opt: ShippingOption) => {
    const chosenName = opt.full_name || `${opt.courier_name} ${opt.service_name}`;
    setCourier(chosenName);
    if (opt.price) {
      setShippingCost(Number(opt.price));
    }
  }, []);

  const getSelectedOptionForCategory = useCallback(
    (category: ShippingCategory) => {
      return category.options.find(isOptionSelected) || null;
    },
    [isOptionSelected]
  );

  return {
    shippingCost,
    setShippingCost,
    courier,
    setCourier,
    shippingOptions,
    loadingShipping,
    storeConfigured,
    originInfo,
    shippingNotice,
    categories,
    openCategories,
    toggleCategory,
    isOptionSelected,
    handleSelectOption,
    getSelectedOptionForCategory,
  };
};

export default useCheckoutShipping;
