import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ChevronRight } from 'lucide-react';
import { LoadingSpinner, Price, Button } from '../../../shared';
import { ReviewSection } from '../components/ReviewSection';
import { ProductImageGallery } from '../components/ProductImageGallery';
import { ProductVariantPicker } from '../components/ProductVariantPicker';
import { ProductActionButtons } from '../components/ProductActionButtons';
import { DEFAULT_FALLBACK_PRICE, DEFAULT_PRODUCT_VARIANTS } from '../constants';
import { useProductDetail } from '../hooks/useProductDetail';

export const ProductDetail: React.FC = () => {
  const {
    product,
    loading,
    errorMsg,
    selectedImage,
    setSelectedImage,
    galleryImages,
    selectedVariant,
    setSelectedVariant,
    addedSuccess,
    isFavorite,
    toggleWishlist,
    handleAddToCart,
    handleBuyNow,
    navigate,
  } = useProductDetail();

  if (loading) return <LoadingSpinner text="Memuat detail produk..." />;
  if (errorMsg || !product) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center font-body">
        <p className="text-red-600 mb-4">{errorMsg || 'Produk tidak ditemukan.'}</p>
        <Button
          type="button"
          variant="blue"
          size="sm"
          className="rounded-full shadow-md shadow-blue-600/20"
          onClick={() => navigate('/product')}
        >
          Kembali ke Katalog
        </Button>
      </div>
    );
  }

  const displayPrice = Number(product.price || DEFAULT_FALLBACK_PRICE).toLocaleString('id-ID');
  const variants = product.variants || product.Variants || DEFAULT_PRODUCT_VARIANTS;

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-gray-800 font-body py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-label text-gray-500 mb-6">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/product" className="hover:text-blue-600">Catalog</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-gray-900 truncate max-w-xs">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-6 sm:p-10 rounded-3xl border border-gray-100 shadow-sm">
          {/* Left: Gallery Images */}
          <ProductImageGallery
            selectedImage={selectedImage}
            galleryImages={galleryImages}
            productName={product.name}
            isFavorite={isFavorite}
            onSelectImage={setSelectedImage}
            onToggleWishlist={toggleWishlist}
          />

          {/* Right: Info & Buy Section */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="px-3 py-1 rounded-full text-xs font-bold font-label bg-blue-50 text-blue-600 border border-blue-100">
                {product.brand || 'Streetwear Series'}
              </span>

              <h1 className="text-2xl sm:text-3xl font-black font-headline text-gray-900 mt-3 mb-2">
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

              {/* Size Variants */}
              <ProductVariantPicker
                variants={variants}
                selectedVariant={selectedVariant}
                onSelectVariant={setSelectedVariant}
              />
            </div>

            {/* Actions */}
            <ProductActionButtons
              addedSuccess={addedSuccess}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
            />
          </div>
        </div>

        {/* Product Reviews */}
        <ReviewSection productId={product.id} />
      </div>
    </div>
  );
};

export default ProductDetail;
