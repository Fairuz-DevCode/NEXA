import React from 'react';
import { Trash2, Plus, Minus } from 'lucide-react';
import { getImageUrl } from '@/lib/image-url';
import { CartItemRowProps } from '@/types';

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  onUpdateQuantity,
  onRemoveItem,
}) => {
  const product = item.Product || item.product;
  const variantSize = item.size || item.ProductVariant?.size;
  const image = getImageUrl(item.product_img_url || product?.img_url || product?.image_url || item);
  const price = Number(item.price || item.price_at_addition || product?.price || 0);

  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all">
      {/* Image */}
      <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F1F3F6] dark:bg-[#ECEFF3] shrink-0 flex items-center justify-center border border-gray-200/70 dark:border-slate-700/30">
        <img
          src={image}
          alt={item.product_name || product?.name}
          onError={(e: any) => {
            const currentSrc = e.target.src || '';
            if (currentSrc.includes('/products/')) {
              const parts = currentSrc.split('/products/');
              const filename = parts[parts.length - 1]?.split('?')[0];
              if (filename && !currentSrc.startsWith('/img/products/')) {
                e.target.src = `/img/products/${filename}`;
              }
            }
          }}
          className="w-full h-full object-contain p-2 mix-blend-multiply"
        />
      </div>

      {/* Details */}
      <div className="flex-1 ml-4 mr-2">
        <h3 className="font-bold text-gray-900 text-sm line-clamp-1">
          {item.product_name || product?.name || 'Streetwear Sneakers'}
        </h3>
        <div className="flex items-center gap-2 mt-1">
          {variantSize && (
            <span className="text-[11px] font-label font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              Size: {variantSize}
            </span>
          )}
          <span className="text-xs font-black font-headline text-blue-600">
            Rp {price.toLocaleString('id-ID')}
          </span>
        </div>
      </div>

      {/* Counter & Action */}
      <div className="flex items-center gap-3">
        <div className="flex items-center border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden bg-gray-50/50 dark:bg-slate-800/70">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer text-gray-600 dark:text-slate-300"
            aria-label="Kurangi kuantitas"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-8 text-center text-xs font-bold text-gray-800 dark:text-slate-100 font-label">
            {item.quantity || 1}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, (item.quantity || 1) + 1)}
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer text-gray-600 dark:text-slate-300"
            aria-label="Tambah kuantitas"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onRemoveItem(item.id)}
          className="p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition-colors cursor-pointer"
          title="Hapus Produk"
          aria-label="Hapus produk dari keranjang"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default CartItemRow;
