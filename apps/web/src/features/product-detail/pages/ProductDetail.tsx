import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { LoadingSpinner } from '@/systems/ui';
import { Button } from '@/components/ui';
import { ReviewSection } from '../components/ReviewSection';
import { ProductCard } from '../components/ProductCard';
import { DEFAULT_PRODUCT_VARIANTS } from '../definitions/productCardConstants';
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
    reviews,
    reviewStats,
    reviewRating,
    setReviewRating,
    reviewComment,
    setReviewComment,
    submittingReview,
    handleSubmitReview,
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

  const variants = product.variants || product.Variants || DEFAULT_PRODUCT_VARIANTS;

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-gray-800 font-body pt-8 pb-12">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-label text-gray-500 mb-6">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/product" className="hover:text-blue-600">Catalog</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-gray-900 truncate max-w-xs">{product.name}</span>
        </div>

        <ProductCard
          product={product}
          selectedImage={selectedImage}
          galleryImages={galleryImages}
          isFavorite={isFavorite}
          variants={variants}
          selectedVariant={selectedVariant}
          onSelectImage={setSelectedImage}
          onToggleWishlist={toggleWishlist}
          onSelectVariant={setSelectedVariant}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
        />

        {/* Product Reviews */}
        <ReviewSection
          reviews={reviews}
          stats={reviewStats}
          rating={reviewRating}
          setRating={setReviewRating}
          comment={reviewComment}
          setComment={setReviewComment}
          submitting={submittingReview}
          onSubmit={handleSubmitReview}
        />
      </div>
    </div>
  );
};

export default ProductDetail;
