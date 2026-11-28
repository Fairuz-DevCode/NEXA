import React from 'react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useCheckout } from '../hooks/useCheckout';
import AddressSelector from '../components/checkout/AddressSelector';
import ShippingMethod from '../components/checkout/ShippingMethod';
import PaymentMethod from '../components/checkout/PaymentMethod';
import OrderSummary from '../components/checkout/OrderSummary';
import VoucherPickerModal from '../components/checkout/VoucherPickerModal';
import PaymentInstruction from './PaymentInstruction';

export const Checkout: React.FC = () => {
  const {
    navigate,
    cartLoading,
    loadingAddresses,
    items,
    selectedAddress,
    recipientName,
    handleGoToAddressSelection,
    shippingCategories,
    openShippingCategories,
    toggleShippingCategory,
    isShippingOptionSelected,
    handleSelectShippingOption,
    getSelectedShippingOptionForCategory,
    loadingShipping,
    storeConfigured,
    originInfo,
    shippingNotice,
    paymentCategories,
    openPaymentCategories,
    togglePaymentCategory,
    paymentType,
    handleSelectPayment,
    getSelectedPaymentOptionForCategory,
    shippingCost,
    submittingOrder,
    totalHargaProduk,
    totalGrand,
    orderSuccessData,
    handlePlaceOrder,
    loyaltyPoints,
    productVoucherCode,
    setProductVoucherCode,
    shippingVoucherCode,
    setShippingVoucherCode,
    usePoints,
    setUsePoints,
    promoBreakdown,
    activeVoucherModal,
    setActiveVoucherModal,
    voucherModalActiveTab,
    setVoucherModalActiveTab,
    voucherManualCode,
    setVoucherManualCode,
    voucherManualError,
    setVoucherManualError,
    eligibleVouchers,
    ineligibleVouchers,
    handleApplyManualVoucher,
    handleSelectVoucher,
    now,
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
      {orderSuccessData ? (
        <PaymentInstruction
          order={orderSuccessData.order}
          payment={orderSuccessData.payment}
          totalGrand={orderSuccessData.totalAmount || (orderSuccessData.order as any)?.total_amount || totalGrand}
          navigate={navigate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <AddressSelector
              selectedAddress={selectedAddress}
              recipientName={recipientName}
              onGoToAddressSelection={handleGoToAddressSelection}
            />
            <ShippingMethod
              categories={shippingCategories}
              openCategories={openShippingCategories}
              onToggleCategory={toggleShippingCategory}
              isOptionSelected={isShippingOptionSelected}
              onSelectOption={handleSelectShippingOption}
              getSelectedOptionForCategory={getSelectedShippingOptionForCategory}
              loading={loadingShipping}
              storeConfigured={storeConfigured}
              originInfo={originInfo}
              shippingNotice={shippingNotice}
            />
            <PaymentMethod
              categories={paymentCategories}
              openCategories={openPaymentCategories}
              onToggleCategory={togglePaymentCategory}
              selectedPaymentType={paymentType}
              onSelectPayment={handleSelectPayment}
              getSelectedOptionForCategory={getSelectedPaymentOptionForCategory}
            />
          </div>

          <OrderSummary
            items={items}
            totalHargaProduk={totalHargaProduk}
            shippingCost={shippingCost}
            totalGrand={totalGrand}
            submittingOrder={submittingOrder}
            onPlaceOrder={handlePlaceOrder}
            productVoucherCode={productVoucherCode}
            shippingVoucherCode={shippingVoucherCode}
            usePoints={usePoints}
            loyaltyPoints={loyaltyPoints}
            promoBreakdown={promoBreakdown}
            onOpenProductVoucherModal={() => {
              setVoucherManualCode('');
              setVoucherManualError(null);
              setActiveVoucherModal('product');
            }}
            onOpenShippingVoucherModal={() => {
              setVoucherManualCode('');
              setVoucherManualError(null);
              setActiveVoucherModal('shipping');
            }}
            onTogglePoints={setUsePoints}
            onRemoveProductVoucher={() => setProductVoucherCode(null)}
            onRemoveShippingVoucher={() => setShippingVoucherCode(null)}
          />
        </div>
      )}

      {activeVoucherModal && (
        <VoucherPickerModal
          isOpen={Boolean(activeVoucherModal)}
          onClose={() => {
            setActiveVoucherModal(null);
            setVoucherManualError(null);
          }}
          title={
            activeVoucherModal === 'product'
              ? 'Pilih Voucher Diskon Belanja'
              : 'Pilih Voucher Gratis / Subsidi Ongkir'
          }
          type={activeVoucherModal}
          subtotal={totalHargaProduk}
          now={now}
          activeTab={voucherModalActiveTab}
          onTabChange={setVoucherModalActiveTab}
          manualCode={voucherManualCode}
          manualError={voucherManualError}
          onManualCodeChange={(val) => {
            setVoucherManualCode(val);
            setVoucherManualError(null);
          }}
          onApplyManual={handleApplyManualVoucher}
          eligibleVouchers={eligibleVouchers}
          ineligibleVouchers={ineligibleVouchers}
          selectedCode={activeVoucherModal === 'product' ? productVoucherCode : shippingVoucherCode}
          onSelectVoucher={handleSelectVoucher}
          onAddMoreItems={() => {
            setActiveVoucherModal(null);
            navigate('/catalog');
          }}
        />
      )}
    </div>
  );
};

export default Checkout;
