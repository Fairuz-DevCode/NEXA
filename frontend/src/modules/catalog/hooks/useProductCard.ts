import { useState } from 'react';
import { useCart } from '../../cart';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { getProductById } from '../services/catalogApi';
import { toggleWishlistApi } from '../../product-detail';
import { Product } from '../../../types';

export const useProductCard = (product: Product) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAddingCart, setIsAddingCart] = useState(false);

  const price = product.price ? Number(product.price) : 0;
  const displayPrice = price.toLocaleString('id-ID');

  const rawOriginalPrice = (product as any).original_price ?? price * 2;
  const originalPrice = rawOriginalPrice.toLocaleString('id-ID');

  const discountPct =
    (product as any).discount ??
    (price > 0 ? Math.round((1 - price / rawOriginalPrice) * 100) : 0);

  const primaryImage = getImageUrl(
    product.img_url || (product as any).image_url || product.image || product
  );

  const rating: number = (product as any).rating ?? 4.8;
  const brandName: string = product.brand || (product as any).Brand?.name || 'NEXA';

  const productPath = (product as any).slug
    ? `/product/${(product as any).Category?.slug ? `${(product as any).Category.slug}/` : ''}${(product as any).slug}`
    : `/product/${product.id}`;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAddingCart) return;

    setIsAddingCart(true);
    try {
      const variants =
        (product as any).variants ||
        (product as any).product_variants ||
        (product as any).Variants ||
        [];
      let variantId = variants[0]?.id ? Number(variants[0].id) : undefined;
      let variantSize = variants[0]?.size;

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

      const rawImg =
        (product as any).img_url ||
        (product as any).image_url ||
        product.image ||
        primaryImage;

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

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk menyimpan ke Wishlist');
      return;
    }

    try {
      const res = await toggleWishlistApi(product.id);
      setIsFavorite(res.inWishlist);
      toast.success(res.message);
    } catch {
      toast.error('Gagal memperbarui Wishlist');
    }
  };

  return {
    price,
    displayPrice,
    originalPrice,
    discountPct,
    primaryImage,
    rating,
    brandName,
    productPath,
    isFavorite,
    isAddingCart,
    handleAddToCart,
    handleToggleFavorite,
  };
};

export default useProductCard;
