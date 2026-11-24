import React from 'react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useCheckout } from '../hooks/useCheckout';
import AddressSelector from '../components/AddressSelector';
import ShippingMethod from '../components/ShippingMethod';
import PaymentMethod from '../components/PaymentMethod';
import OrderSummary from '../components/OrderSummary';
import PaymentInstruction from './PaymentInstruction';

export const Checkout: React.FC = () => {
  const {
    navigate,
    cartLoading,
    loadingAddresses,
    items,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    courier,
    setCourier,
    shippingOptions,
    loadingShipping,
    handleSelectShippingOption,
    paymentType,
    setPaymentType,
    shippingCost,
    submittingOrder,
    totalHargaProduk,
    totalGrand,
    orderSuccessData,
    handlePlaceOrder,
    handlePayWithSnap,
  } = useCheckout();

  if (cartLoading || loadingAddresses) {
    return <LoadingSpinner text="Memuat halaman checkout..." />;
  }

  if (items.length === 0 && !orderSuccessData) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 font-body">
      <h1 className="text-2xl font-extrabold font-headline text-gray-900 mb-6">
        Checkout & Pembayaran
      </h1>

      {orderSuccessData ? (
        /* SHOPEE STYLE DIRECT PAYMENT INSTRUCTION SCREEN */
        <PaymentInstruction
          order={orderSuccessData.order}
          payment={orderSuccessData.payment}
          totalGrand={orderSuccessData.totalAmount || (orderSuccessData.order as any)?.total_amount || totalGrand}
          navigate={navigate}
        />
      ) : (
        /* CHECKOUT FORM */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <AddressSelector
              addresses={addresses}
              selectedAddressId={selectedAddressId}
              onSelectAddress={setSelectedAddressId}
            />
            <ShippingMethod
              courier={courier}
              setCourier={setCourier}
              options={shippingOptions}
              loading={loadingShipping}
              onSelectOption={handleSelectShippingOption}
            />
            <PaymentMethod paymentType={paymentType} setPaymentType={setPaymentType} />
          </div>

          <OrderSummary
            items={items}
            totalHargaProduk={totalHargaProduk}
            shippingCost={shippingCost}
            totalGrand={totalGrand}
            submittingOrder={submittingOrder}
            onPlaceOrder={handlePlaceOrder}
          />
        </div>
      )}
    </div>
  );
};

export default Checkout;
