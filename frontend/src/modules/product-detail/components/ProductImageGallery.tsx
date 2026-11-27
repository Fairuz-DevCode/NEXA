import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { ProductImage } from '../../../shared';
import { ProductImageGalleryProps } from '../../../types';

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  selectedImage,
  galleryImages,
  productName,
  isFavorite,
  onSelectImage,
  onToggleWishlist,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [galleryImages]);

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 items-stretch">
      {/* Thumbnail Strip (di kiri pada desktop/tablet, di bawah pada mobile) */}
      <div className="grid grid-cols-4 sm:flex sm:flex-col gap-2.5 sm:gap-3 sm:w-20 md:w-24 shrink-0">
        {galleryImages.map((img, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                onSelectImage(img);
              }}
              className={`w-full h-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-white ${
                isSelected
                  ? 'border-blue-600 shadow-sm ring-2 ring-blue-600/20 opacity-100'
                  : 'border-gray-100 opacity-70 hover:opacity-100 hover:border-gray-300'
              }`}
            >
              <ProductImage src={img} alt="" className="w-full h-full object-contain p-1.5 sm:p-2" />
            </button>
          );
        })}
      </div>

      {/* Main Product Image */}
      <div className="relative flex-1 w-full h-80 sm:h-[450px] rounded-2xl overflow-hidden bg-white border border-gray-100 flex items-center justify-center">
        <ProductImage
          src={selectedImage}
          alt={productName}
          className="w-full h-full object-contain p-4"
        />
        <button
          type="button"
          onClick={onToggleWishlist}
          className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-md rounded-full shadow-md hover:scale-110 transition-transform cursor-pointer"
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
        </button>
      </div>
    </div>
  );
};

export default ProductImageGallery;
