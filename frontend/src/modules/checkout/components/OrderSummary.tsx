import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button, Price, ProductImage } from '../../../shared';
import { OrderSummaryProps } from '../../../types';

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  items,
  totalHargaProduk,
  shippingCost,
  totalGrand,
  submittingOrder,
  onPlaceOrder,
}) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-fit space-y-4">
      <h2 className="text-base font-bold font-headline text-gray-900 border-b border-gray-100 pb-3">
        Ringkasan Pesanan
      </h2>

      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
        {items.map((item) => {
          const productObj = item.Product || item.product;
          const productImg =
            item.product_img_url ||
            productObj?.img_url ||
            productObj?.image_url ||
            productObj?.image ||
            item;
          const productName =
            item.product_name ||
            productObj?.name ||
            'Produk';
          const unitPrice = Number(
            item.price ||
            item.price_at_addition ||
            productObj?.price ||
            0
          );

          return (
            <div key={item.id} className="flex items-center gap-3 text-xs">
              <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                <ProductImage
                  src={productImg}
                  alt={productName}
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-900 line-clamp-1">
                  {productName}
                </p>
                <p className="text-gray-500">
                  Qty: {item.quantity}
                  {item.size ? ` • Size: ${item.size}` : ''}
                </p>
              </div>
              <Price
                amount={unitPrice * item.quantity}
                size="xs"
                className="font-bold text-gray-900"
              />
            </div>
          );
        })}
      </div>

      <div className="border-t border-gray-100 pt-3 space-y-2 text-xs font-body">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal Produk</span>
          <Price amount={totalHargaProduk} size="xs" className="font-semibold text-gray-900" />
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Biaya Pengiriman</span>
          <Price amount={shippingCost} size="xs" className="font-semibold text-gray-900" />
        </div>
        <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-sm font-bold">
          <span className="text-gray-900">Total Tagihan</span>
          <Price amount={totalGrand} size="lg" variant="highlight" />
        </div>
      </div>

      <Button
        variant="blue"
        size="lg"
        fullWidth
        disabled={submittingOrder}
        isLoading={submittingOrder}
        loadingText="Memproses Pesanan..."
        onClick={onPlaceOrder}
        iconRight={ArrowRight}
      >
        Buat Pesanan Sekarang
      </Button>
    </div>
  );
};

export default OrderSummary;
