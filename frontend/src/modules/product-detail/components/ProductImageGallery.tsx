import React from 'react';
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
  return (
    <div className="space-y-4">
      <div className="relative w-full h-96 sm:h-[450px] rounded-2xl overflow-hidden bg-white border border-gray-100 flex items-center justify-center">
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

      <div className="grid grid-cols-4 gap-3">
        {galleryImages.map((img, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectImage(img)}
            className={`w-full h-24 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-white ${
              selectedImage === img
                ? 'border-blue-600 scale-105 shadow-sm ring-2 ring-blue-600/20'
                : 'border-gray-100 opacity-70 hover:opacity-100'
            }`}
          >
            <ProductImage src={img} alt="" className="w-full h-full object-contain p-2" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProductImageGallery;
