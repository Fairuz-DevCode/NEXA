import { useNavigate } from 'react-router-dom';
import { useCart } from '@/features/cart';
import { useCheckoutAddress } from './useCheckoutAddress';
import { useCheckoutShipping } from './useCheckoutShipping';
import { useCheckoutPayment } from './useCheckoutPayment';
import { useCheckoutPromo } from './useCheckoutPromo';
import { useCheckoutOrder } from './useCheckoutOrder';

export const useCheckout = () => {
  const navigate = useNavigate();
  const { cartData, cartLoading } = useCart();
  const items = cartData?.items || [];
  const totalHargaProduk = cartData?.total_price || 0;

  const address = useCheckoutAddress();
  const shipping = useCheckoutShipping(address.selectedAddressId);
  const payment = useCheckoutPayment();
  const promo = useCheckoutPromo({
    totalHargaProduk,
    shippingCost: shipping.shippingCost,
    itemsLength: items.length,
  });

  const totalGrand = promo.promoBreakdown
    ? promo.promoBreakdown.finalTotalAmount
    : totalHargaProduk + shipping.shippingCost;

  const order = useCheckoutOrder({
    selectedAddressId: address.selectedAddressId,
    shippingCost: shipping.shippingCost,
    productVoucherCode: promo.productVoucherCode,
    shippingVoucherCode: promo.shippingVoucherCode,
    usePoints: promo.usePoints,
    totalGrand,
    paymentType: payment.paymentType,
    storeConfigured: shipping.storeConfigured,
    shippingOptionsCount: shipping.shippingOptions.length,
    shippingNotice: shipping.shippingNotice,
  });

  return {
    navigate,
    cartLoading,
    items,
    totalHargaProduk,
    totalGrand,
    ...address,
    shippingCategories: shipping.categories,
    openShippingCategories: shipping.openCategories,
    toggleShippingCategory: shipping.toggleCategory,
    isShippingOptionSelected: shipping.isOptionSelected,
    handleSelectShippingOption: shipping.handleSelectOption,
    getSelectedShippingOptionForCategory: shipping.getSelectedOptionForCategory,
    shippingCost: shipping.shippingCost,
    setShippingCost: shipping.setShippingCost,
    courier: shipping.courier,
    setCourier: shipping.setCourier,
    shippingOptions: shipping.shippingOptions,
    loadingShipping: shipping.loadingShipping,
    storeConfigured: shipping.storeConfigured,
    originInfo: shipping.originInfo,
    shippingNotice: shipping.shippingNotice,
    paymentCategories: payment.categories,
    openPaymentCategories: payment.openCategories,
    togglePaymentCategory: payment.toggleCategory,
    paymentType: payment.paymentType,
    setPaymentType: payment.setPaymentType,
    handleSelectPayment: payment.handleSelectPayment,
    getSelectedPaymentOptionForCategory: payment.getSelectedOptionForCategory,
    ...promo,
    ...order,
  };
};

export default useCheckout;
