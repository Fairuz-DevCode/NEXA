import { useState, useEffect, useCallback } from 'react';
import { PaymentOption, PaymentCategory } from '../../../types';
import { DEFAULT_PAYMENT_TYPE, PAYMENT_CATEGORIES } from '../constants';

export const useCheckoutPayment = () => {
  const [paymentType, setPaymentType] = useState(DEFAULT_PAYMENT_TYPE);
  const categories = PAYMENT_CATEGORIES;

  const findCategoryByPayment = useCallback(
    (type: string) => {
      for (const cat of categories) {
        if (cat.options.some((opt) => opt.id === type)) {
          return cat.id;
        }
      }
      return 'virtual_account';
    },
    [categories]
  );

  const [openCategories, setOpenCategories] = useState<string[]>([
    findCategoryByPayment(paymentType),
  ]);

  useEffect(() => {
    const parentCat = findCategoryByPayment(paymentType);
    setOpenCategories((prev) =>
      prev.includes(parentCat) ? prev : [...prev, parentCat]
    );
  }, [paymentType, findCategoryByPayment]);

  const toggleCategory = useCallback((catId: string) => {
    setOpenCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  }, []);

  const handleSelectPayment = useCallback((id: string) => {
    setPaymentType(id);
  }, []);

  const getSelectedOptionForCategory = useCallback(
    (category: PaymentCategory): PaymentOption | null => {
      return category.options.find((opt) => opt.id === paymentType) || null;
    },
    [paymentType]
  );

  return {
    paymentType,
    setPaymentType,
    categories,
    openCategories,
    toggleCategory,
    handleSelectPayment,
    getSelectedOptionForCategory,
  };
};

export default useCheckoutPayment;
