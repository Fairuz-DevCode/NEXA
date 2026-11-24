import React from 'react';
import { Button } from '../../../shared';
import { ProductVariantPickerProps } from '../../../types';

export const ProductVariantPicker: React.FC<ProductVariantPickerProps> = ({
  variants,
  selectedVariant,
  onSelectVariant,
}) => {
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold font-label text-gray-900 uppercase tracking-wider">
          Pilih Ukuran
        </span>
        <span className="text-xs text-blue-600 font-bold hover:underline cursor-pointer">
          Panduan Ukuran
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {variants.map((v: any) => {
          const isSelected = selectedVariant?.id === v.id;
          return (
            <Button
              key={v.id}
              type="button"
              variant={isSelected ? 'blue' : 'outline'}
              size="sm"
              className={isSelected ? 'scale-105' : 'bg-white'}
              onClick={() => onSelectVariant(v)}
            >
              EU {v.size}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default ProductVariantPicker;
