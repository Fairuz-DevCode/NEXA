import React from 'react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useCartPage } from '../hooks/useCartPage';
import { CartEmptyState, CartHeader, CartItemRow, CartOrderSummary } from '../components';

export const Cart: React.FC = () => {
  const {
    items,
    totalHarga,
    cartLoading,
    updateQuantity,
    removeItem,
    handleProceedCheckout,
  } = useCartPage();

  if (cartLoading) {
    return <LoadingSpinner text="Memuat keranjang belanja..." />;
  }

  if (items.length === 0) {
    return <CartEmptyState />;
  }

  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 font-body">
      {/* Header */}
      <CartHeader itemCount={items.length} />

      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {/* Item List */}
        <div className="lg:col-span-2 xl:col-span-3 space-y-4">
          {items.map((item: any) => (
            <CartItemRow
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemoveItem={removeItem}
            />
          ))}
        </div>

        {/* Order Summary Checkout Card */}
        <CartOrderSummary
          totalItems={items.length}
          totalHarga={totalHarga}
          onProceedCheckout={handleProceedCheckout}
        />
      </div>
    </div>
  );
};

export default Cart;
