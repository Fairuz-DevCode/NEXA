import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Maximize2, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../../cart';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { api } from '../../../shared/services/api';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { getProductById } from '../services/catalogApi';
import { Product } from '../../../types';

interface ProductCardProps {
  product: Product;
  pageBg?: string;
}

/* ──────────────────────────────────────────────────────────
  ProductCard
────────────────────────────────────────────────────────── */
export const ProductCard: React.FC<ProductCardProps> = ({ product, pageBg = '#F6F7F9' }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAddingCart, setIsAddingCart] = useState(false);

  /* price */
  const price = product.price ? Number(product.price) : 0;
  const displayPrice = price.toLocaleString('id-ID');

  /* original price: 2× current (mock) – replace with real field if available */
  const originalPrice = ((product as any).original_price ?? price * 2).toLocaleString('id-ID');

  /* discount percent */
  const discountPct =
    (product as any).discount ??
    (price > 0 ? Math.round((1 - price / ((product as any).original_price ?? price * 2)) * 100) : 0);

  /* image */
  const primaryImage = getImageUrl(
    product.img_url || (product as any).image_url || product.image || product
  );

  /* rating */
  const rating: number = (product as any).rating ?? 4.8;

  /* route */
  const productPath = (product as any).slug
    ? `/product/${(product as any).Category?.slug ? `${(product as any).Category.slug}/` : ''}${(product as any).slug}`
    : `/product/${product.id}`;

  const handleAddCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAddingCart) return;

    setIsAddingCart(true);
    try {
      let variants = (product as any).variants || (product as any).product_variants || (product as any).Variants || [];
      let variantId = variants[0]?.id ? Number(variants[0].id) : undefined;
      let variantSize = variants[0]?.size;

      // Jika belum ada variant terpasang, resolve langsung dari API
      if (!variantId) {
        try {
          const detail = await getProductById(product.id);
          const detailVars = detail?.variants || detail?.product_variants || [];
          if (detailVars.length > 0 && detailVars[0]?.id) {
            variantId = Number(detailVars[0].id);
            variantSize = detailVars[0].size;
          }
        } catch {
          // fallback
        }
      }

      const rawImg = (product as any).img_url || (product as any).image_url || product.image || primaryImage;

      await addToCart(Number(product.id), variantId, 1, {
        name: product.name,
        img_url: rawImg,
        price: price,
        size: variantSize || 'Standard',
      });
      toast.success(`${product.name} berhasil ditambahkan ke keranjang!`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Gagal menambah ke keranjang');
    } finally {
      setIsAddingCart(false);
    }
  };

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk menyimpan ke Wishlist');
      return;
    }

    try {
      const res = await api.post('/wishlist/toggle', { productId: product.id });
      const inWishlist = res.data?.data?.inWishlist;
      setIsFavorite(Boolean(inWishlist));
      toast.success(res.data?.message || (inWishlist ? 'Ditambahkan ke Wishlist' : 'Dihapus dari Wishlist'));
    } catch {
      toast.error('Gagal memperbarui Wishlist');
    }
  };

  return (
    <div className="group relative flex flex-col w-full bg-white rounded-3xl p-3 sm:p-3.5 hover:-translate-y-1 transition-all duration-300 font-body select-none">
      {/* ── IMAGE AREA (Sesuai Background, Tanpa Kotak Abu-abu) ── */}
      <div className="relative rounded-2xl bg-white overflow-hidden">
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
            onClick={toggleFavorite}
            className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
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
            className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:scale-110 transition-transform"
            title="Lihat Detail"
          >
            <Maximize2 className="w-3.5 h-3.5 text-gray-500" />
          </Link>
        </div>

        {/* Product Image */}
        <Link to={productPath} className="block">
          <img
            src={primaryImage}
            alt={product.name}
            onError={(e: any) => {
              const currentSrc = e.target.src || '';
              if (currentSrc.includes('/uploads/products/')) {
                const parts = currentSrc.split('/uploads/products/');
                const filename = parts[1]?.split('?')[0];
                if (filename && !currentSrc.startsWith('/img/products/')) {
                  e.target.src = `/img/products/${filename}`;
                  return;
                }
              }
              e.target.onerror = null;
              e.target.src =
                'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80';
            }}
            className="w-full h-52 sm:h-60 object-contain rounded-2xl p-4 group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      </div>

      {/* ── INFO AREA ── */}
      <div className="mt-3 px-1 pb-1 pr-14">
        {/* Brand + Rating row */}
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-xs text-gray-500 font-medium">
            {product.brand || (product as any).Brand?.name || 'NEXA'}
          </span>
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
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-base font-black text-gray-900">Rp {displayPrice}</span>
          <span className="text-sm text-gray-400 line-through font-medium">Rp {originalPrice}</span>
        </div>
      </div>

      {/* ── CONTOURED NOTCH & FLOATING CART BUTTON (Bottom-Right Cutout) ── */}
      {/* Top fillet curve (curving into right edge) */}
      <svg
        className="absolute bottom-14 right-0 w-4 h-4 pointer-events-none z-10"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path d="M16 0 L16 16 L0 16 A 16 16 0 0 1 16 0 Z" fill={pageBg} />
      </svg>
      {/* Left fillet curve (curving into bottom edge) */}
      <svg
        className="absolute bottom-0 right-14 w-4 h-4 pointer-events-none z-10"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path d="M0 16 L16 16 L16 0 A 16 16 0 0 1 0 16 Z" fill={pageBg} />
      </svg>
      {/* Nook Background Cutout */}
      <div
        style={{ backgroundColor: pageBg }}
        className="absolute bottom-0 right-0 w-14 h-14 rounded-tl-2xl pointer-events-none z-10"
      />

      {/* Floating Cart Button */}
      <button
        onClick={handleAddCart}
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
