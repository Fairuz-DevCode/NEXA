import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Maximize2, ShoppingCart, Star } from 'lucide-react';
import { ProductImage, Price } from '@/components/shared';
import { ProductCardProps } from '@/types';
import { useProductCard } from '../hooks/useProductCard';

export const ProductCard: React.FC<ProductCardProps> = ({ product, pageBg = 'var(--surface-page, #F6F7F9)' }) => {
  const {
    discountPct,
    primaryImage,
    rating,
    brandName,
    productPath,
    isFavorite,
    isAddingCart,
    handleAddToCart,
    handleToggleFavorite,
  } = useProductCard(product);

  return (
    <div className="group relative flex flex-col w-full bg-white border border-gray-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-md rounded-3xl p-3 sm:p-3.5 hover:-translate-y-1 transition-all duration-300 font-body select-none">
      {/* ── IMAGE AREA (Soft Studio Frame) ── */}
      <div className="relative rounded-2xl bg-[#F1F3F6] dark:bg-[#ECEFF3] overflow-hidden">
        {/* Discount badge */}
        {discountPct > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-blue-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {discountPct}% Off
          </span>
        )}

        {/* Action buttons – right column */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
          {/* Wishlist */}
          <button
            onClick={handleToggleFavorite}
            className="w-8 h-8 rounded-full bg-white dark:bg-white shadow-sm flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
            title="Wishlist"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-400'
              }`}
            />
          </button>

          {/* Expand / Quick View */}
          <Link
            to={productPath}
            className="w-8 h-8 rounded-full bg-white dark:bg-white shadow-sm flex items-center justify-center hover:scale-110 transition-transform"
            title="Lihat Detail"
          >
            <Maximize2 className="w-3.5 h-3.5 text-gray-500 dark:text-gray-500" />
          </Link>
        </div>

        {/* Product Image */}
        <Link to={productPath} className="block">
          <ProductImage
            src={primaryImage}
            alt={product.name}
            className="w-full h-52 sm:h-60 object-contain rounded-2xl p-4 mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>

      {/* ── INFO AREA ── */}
      <div className="mt-3 px-1 pb-1 pr-14">
        {/* Brand + Rating row */}
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-xs text-gray-500 font-medium">{brandName}</span>
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-gray-700">{rating}</span>
          </div>
        </div>

        {/* Product name */}
        <Link to={productPath}>
          <h3 className="text-sm font-extrabold font-headline text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Price row */}
        <div className="mt-1.5">
          <Price
            amount={product.price}
            originalAmount={(product as any).original_price ?? (Number(product.price || 0) * 2)}
            size="md"
          />
        </div>
      </div>

      {/* ── CONTOURED NOTCH & FLOATING CART BUTTON ── */}
      <svg
        className="absolute bottom-14 right-0 w-4 h-4 pointer-events-none z-10"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path d="M16 0 L16 16 L0 16 A 16 16 0 0 1 16 0 Z" fill={pageBg} />
      </svg>
      <svg
        className="absolute bottom-0 right-14 w-4 h-4 pointer-events-none z-10"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path d="M0 16 L16 16 L16 0 A 16 16 0 0 1 0 16 Z" fill={pageBg} />
      </svg>
      <div
        style={{ backgroundColor: pageBg }}
        className="absolute bottom-0 right-0 w-14 h-14 rounded-tl-2xl pointer-events-none z-10"
      />

      {/* Floating Cart Button */}
      <button
        onClick={handleAddToCart}
        disabled={isAddingCart}
        className="absolute bottom-1 right-1 w-11 h-11 rounded-2xl bg-white shadow-md border border-gray-150 flex items-center justify-center text-gray-800 hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer z-20 group/btn disabled:opacity-60 disabled:cursor-not-allowed"
        title="Tambah ke Keranjang"
      >
        {isAddingCart ? (
          <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        ) : (
          <ShoppingCart className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
        )}
      </button>
    </div>
  );
};

export default ProductCard;
