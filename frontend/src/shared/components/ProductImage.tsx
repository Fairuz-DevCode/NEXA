import React, { useState, useEffect } from 'react';
import { getImageUrl } from '../utils/imageUrl';

const DEFAULT_FALLBACK =
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80';

export interface ProductImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: any;
  alt?: string;
  fallbackSrc?: string;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt = 'Produk',
  fallbackSrc = DEFAULT_FALLBACK,
  className = '',
  onError,
  ...props
}) => {
  const [imgSrc, setImgSrc] = useState<string>(() => getImageUrl(src));
  const [hasTriedLocal, setHasTriedLocal] = useState(false);

  useEffect(() => {
    setImgSrc(getImageUrl(src));
    setHasTriedLocal(false);
  }, [src]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const current = (e.currentTarget as HTMLImageElement).src || '';

    // Coba fallback ke folder lokal jika format URL mengandung /products/
    if (!hasTriedLocal && current.includes('/products/')) {
      setHasTriedLocal(true);
      const parts = current.split('/products/');
      const filename = parts[parts.length - 1]?.split('?')[0];
      if (filename && !current.startsWith('/img/products/')) {
        setImgSrc(`/img/products/${filename}`);
        return;
      }
    }

    // Jika tetap gagal atau bukan dari /products/, arahkan ke default fallback
    setImgSrc(fallbackSrc);

    if (onError) {
      onError(e);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={handleError}
      className={className}
      {...props}
    />
  );
};

export default ProductImage;
