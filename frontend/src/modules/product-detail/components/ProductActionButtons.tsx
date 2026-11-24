import React from 'react';
import { ShoppingBag, CheckCircle2 } from 'lucide-react';
import { PRODUCT_GUARANTEES } from '../constants';
import { Button } from '../../../shared';
import { ProductActionButtonsProps } from '../../../types';

export const ProductActionButtons: React.FC<ProductActionButtonsProps> = ({
  addedSuccess,
  onAddToCart,
  onBuyNow,
}) => {
  return (
    <div className="space-y-4 pt-4 border-t border-gray-100">
      {addedSuccess && (
        <div className="flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 p-3 rounded-xl border border-blue-200">
          <CheckCircle2 className="w-4 h-4" /> Berhasil ditambahkan ke keranjang!
        </div>
      )}

      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline-blue"
          size="lg"
          className="flex-1 rounded-2xl"
          onClick={onAddToCart}
          icon={ShoppingBag}
        >
          Tambah Keranjang
        </Button>
        <Button
          type="button"
          variant="blue"
          size="lg"
          className="flex-1 rounded-2xl"
          onClick={onBuyNow}
        >
          Beli Sekarang
        </Button>
      </div>

      {/* Guarantees */}
      <div className="grid grid-cols-3 gap-2 pt-4 text-center">
        {PRODUCT_GUARANTEES.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="p-3 rounded-xl bg-gray-50 flex flex-col items-center gap-1">
              <Icon className="w-5 h-5 text-gray-700" />
              <span className="text-[10px] font-bold text-gray-600">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
