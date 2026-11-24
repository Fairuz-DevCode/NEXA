import { useState, useEffect, useCallback } from 'react';
import { PAYMENT_CATEGORIES } from '../constants';
import { PaymentCategory, PaymentOption } from '../../../types';

interface UsePaymentMethodParams {
  paymentType: string;
  setPaymentType: (type: string) => void;
}

export const usePaymentMethod = ({
  paymentType,
  setPaymentType,
}: UsePaymentMethodParams) => {
  const categories = PAYMENT_CATEGORIES;

  const findCategoryByPayment = useCallback((type: string) => {
    for (const cat of categories) {
      if (cat.options.some((opt) => opt.id === type)) {
        return cat.id;
      }
    }
    return 'virtual_account';
  }, [categories]);

  const [openCategories, setOpenCategories] = useState<string[]>([
    findCategoryByPayment(paymentType),
  ]);

  useEffect(() => {
    const parentCat = findCategoryByPayment(paymentType);
    setOpenCategories((prev) => (prev.includes(parentCat) ? prev : [...prev, parentCat]));
  }, [paymentType, findCategoryByPayment]);

  const toggleCategory = useCallback((catId: string) => {
    setOpenCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  }, []);

  const handleSelectPayment = useCallback(
    (id: string) => {
      setPaymentType(id);
    },
    [setPaymentType]
  );

  const getSelectedOptionForCategory = useCallback(
    (category: PaymentCategory): PaymentOption | null => {
      return category.options.find((opt) => opt.id === paymentType) || null;
    },
    [paymentType]
  );

  return {
    categories,
    openCategories,
    toggleCategory,
    handleSelectPayment,
    getSelectedOptionForCategory,
    paymentType,
  };
};

export default usePaymentMethod;
