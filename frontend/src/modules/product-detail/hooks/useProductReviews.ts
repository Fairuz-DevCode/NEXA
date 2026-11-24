import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { Review, ReviewStats } from '../../../types';
import { getProductReviewsApi, createProductReviewApi } from '../services/productDetailApi';

export const useProductReviews = (productId: number) => {
  const { user } = useAuth();
  const toast = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    avg_rating: 0,
    total_reviews: 0,
  });
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!productId) return;
    try {
      const data = await getProductReviewsApi(productId);
      setReviews(data.reviews);
      setStats(data.stats);
    } catch {
      // ignore
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk memberikan ulasan');
      return;
    }
    if (!comment.trim()) {
      toast.error('Mohon tuliskan ulasan Anda');
      return;
    }

    setSubmitting(true);
    try {
      await createProductReviewApi(productId, {
        rating,
        comment,
      });
      toast.success('Ulasan berhasil dikirim!');
      setComment('');
      setRating(5);
      fetchReviews();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirimkan ulasan');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    reviews,
    stats,
    rating,
    setRating,
    comment,
    setComment,
    submitting,
    handleSubmit,
    fetchReviews,
  };
};

export default useProductReviews;
