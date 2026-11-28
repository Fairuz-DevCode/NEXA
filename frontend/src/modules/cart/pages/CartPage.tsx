import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useCartPage } from '../hooks/useCartPage';
import { CartEmptyState, CartItemRow, CartOrderSummary } from '../components';

export const CartPage: React.FC = () => {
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
      <div className="flex items-center gap-3 border-b border-gray-200 pb-4 mb-6">
        <Link
          to="/"
          className="p-1.5 -ml-1.5 rounded-xl text-gray-700 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
          title="Kembali Belanja"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-extrabold font-headline text-gray-900 tracking-tight">
          Keranjang Belanja ({items.length} Item)
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8">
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

        <CartOrderSummary
          totalItems={items.length}
          totalHarga={totalHarga}
          onProceedCheckout={handleProceedCheckout}
        />
      </div>
    </div>
  );
};

export default CartPage;
