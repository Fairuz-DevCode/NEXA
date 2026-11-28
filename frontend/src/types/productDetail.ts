import React from 'react';

export interface ProductVariantFallback {
  id: number;
  size: string;
  stock: number;
}

export interface ProductGuaranteeItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

export interface ProductImageGalleryProps {
  selectedImage: string;
  galleryImages: string[];
  productName: string;
  isFavorite: boolean;
  onSelectImage: (img: string) => void;
  onToggleWishlist: () => void;
}

export interface ProductVariantPickerProps {
  variants: any[];
  selectedVariant: any;
  onSelectVariant: (variant: any) => void;
}

export interface ProductActionButtonsProps {
  addedSuccess?: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export interface ProductDetailCardProps {
  product: any;
  selectedImage: string;
  galleryImages: string[];
  isFavorite: boolean;
  variants: any[];
  selectedVariant: any;
  onSelectImage: (img: string) => void;
  onToggleWishlist: () => void;
  onSelectVariant: (variant: any) => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export type ProductCardProps = ProductDetailCardProps;

export interface Review {
  id: number;
  product_id: number;
  rating: number;
  comment: string;
  created_at: string;
  user_name: string;
}

export interface ReviewStats {
  avg_rating: number;
  total_reviews: number;
}

export interface ReviewSectionProps {
  productId?: number;
  reviews: Review[];
  stats: ReviewStats;
  rating: number;
  setRating: (rating: number) => void;
  comment: string;
  setComment: (comment: string) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}
