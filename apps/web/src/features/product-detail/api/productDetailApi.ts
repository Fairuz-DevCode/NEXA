import API from '@/lib/api';
import { Review, ReviewStats } from '@/types';
import type { CreateReviewRequest } from '@shared/contracts/review.contract';
import type { ToggleWishlistRequest } from '@shared/contracts/wishlist.contract';

export interface ProductReviewsResponse {
  reviews: Review[];
  stats: ReviewStats;
}

export const getProductReviewsApi = async (productId: number | string): Promise<ProductReviewsResponse> => {
  const res = await API.get(`/products/${productId}/reviews`);
  const data = res.data?.data;
  return {
    reviews: data?.reviews || [],
    stats: {
      avg_rating: Number(data?.stats?.avg_rating || 0),
      total_reviews: Number(data?.stats?.total_reviews || 0),
    },
  };
};

export const createProductReviewApi = async (
  productId: number | string,
  payload: CreateReviewRequest
): Promise<void> => {
  await API.post(`/products/${productId}/reviews`, payload);
};

export const toggleWishlistApi = async (
  productId: number | string
): Promise<{ inWishlist: boolean; message: string }> => {
  const payload: ToggleWishlistRequest = { productId: Number(productId) };
  const res = await API.post('/wishlist/toggle', payload);
  return {
    inWishlist: Boolean(res.data?.data?.inWishlist),
    message: res.data?.message || 'Wishlist diperbarui',
  };
};
