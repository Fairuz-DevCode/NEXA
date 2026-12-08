import React, { useState, useEffect } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Button } from '@/components/ui';
import { Price, ProductImage } from '@/systems/ui';
import { PRODUCT_GUARANTEES } from '../definitions/productCardConstants';
import {
  ProductActionButtonsProps,
  ProductImageGalleryProps,
  ProductVariantPickerProps,
  ProductDetailCardProps,
} from '@/types/productDetail';

export type ProductCardProps = ProductDetailCardProps;

// ============================================================================
// 1. SUB-KOMPONEN: ProductImageGallery
// ============================================================================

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
      {/* Thumbnail Strip */}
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

// ============================================================================
// 2. SUB-KOMPONEN: ProductVariantPicker
// ============================================================================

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

// ============================================================================
// 3. SUB-KOMPONEN: ProductActionButtons
// ============================================================================

export const ProductActionButtons: React.FC<ProductActionButtonsProps> = ({
  onAddToCart,
  onBuyNow,
}) => {
  return (
    <div className="space-y-4 pt-4 border-t border-gray-100">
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

// ============================================================================
// 4. KOMPONEN UTAMA (DI SATUKAN DI PALING BAWAH): ProductCard
// ============================================================================

export const ProductCard: React.FC<ProductDetailCardProps> = ({
  product,
  selectedImage,
  galleryImages,
  isFavorite,
  variants,
  selectedVariant,
  onSelectImage,
  onToggleWishlist,
  onSelectVariant,
  onAddToCart,
  onBuyNow,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-6 sm:p-10 rounded-3xl border border-gray-100 shadow-sm">
      {/* 1. Left: Gallery Images */}
      <ProductImageGallery
        selectedImage={selectedImage}
        galleryImages={galleryImages}
        productName={product.name}
        isFavorite={isFavorite}
        onSelectImage={onSelectImage}
        onToggleWishlist={onToggleWishlist}
      />

      {/* 2. Right: Info & Buy Section */}
      <div className="flex flex-col justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-headline text-gray-900 mb-2">
            {product.name}
          </h1>

          <div className="flex items-center gap-2 mb-4">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-xs font-bold font-label text-gray-700">4.9 (128 ulasan)</span>
          </div>

          <div className="mb-6">
            <Price amount={product.price} size="xl" className="text-3xl text-blue-600" />
          </div>

          <p className="text-sm text-gray-600 leading-relaxed mb-6">
            {product.description ||
              'Sepatu sneakers dengan desain modern aerodinamis untuk kenyamanan aktivitas harian. Dibuat dengan bahan berkualitas tinggi dan sol yang empuk.'}
          </p>

          {/* 2a. Size Variants */}
          <ProductVariantPicker
            variants={variants}
            selectedVariant={selectedVariant}
            onSelectVariant={onSelectVariant}
          />
        </div>

        {/* 2b. Actions */}
        <ProductActionButtons
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
        />
      </div>
    </div>
  );
};

export default ProductCard;
