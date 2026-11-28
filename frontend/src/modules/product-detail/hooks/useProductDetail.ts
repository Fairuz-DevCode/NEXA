import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, getBySlugPath } from '../../catalog';
import { useCart } from '../../cart';
import { useAuth } from '../../auth';
import { useWishlist } from '../../user';
import { useToast } from '../../../shared/components/Toast';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { Review, ReviewStats } from '../../../types';
import { getProductReviewsApi, createProductReviewApi } from '../services/productDetailApi';

export const useProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { toggleWishlist: toggleWishlistCtx, isInWishlist } = useWishlist();
  const toast = useToast();

  // --- Product Detail State ---
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  // --- Product Reviews State ---
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats>({
    avg_rating: 0,
    total_reviews: 0,
  });
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch Product Detail
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    if (!id) return;

    const fetchDetail = /^\d+$/.test(id) ? getProductById(id) : getBySlugPath(id);

    fetchDetail
      .then((res) => {
        if (isMounted && res) {
          const data = res.product || res;
          setProduct(data);
          const primaryImg = getImageUrl(data.img_url || data.image_url || data);
          setSelectedImage(primaryImg);

          const apiGallery = Array.isArray(data.images)
            ? data.images.map((img: any) => getImageUrl(typeof img === 'string' ? img : img?.url || img?.img_url))
            : Array.isArray(data.gallery)
            ? data.gallery.map((img: any) => getImageUrl(typeof img === 'string' ? img : img?.url || img?.img_url))
            : [];

          const baseGallery = apiGallery.length > 0 ? apiGallery : [primaryImg];
          const paddedGallery = [...baseGallery];
          while (paddedGallery.length < 4) {
            paddedGallery.push(primaryImg);
          }
          setGalleryImages(paddedGallery.slice(0, 4));

          const variants = data.variants || data.Variants || [];
          if (variants.length > 0) {
            setSelectedVariant(variants[0]);
          }
        }
      })
      .catch((err) => {
        if (isMounted) setErrorMsg('Gagal memuat detail produk. ' + (err.response?.data?.message || ''));
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [id]);

  // Sync Wishlist State
  useEffect(() => {
    if (product?.id) {
      setIsFavorite(isInWishlist(product.id));
    }
  }, [product?.id, isInWishlist]);

  // Fetch Reviews
  const fetchReviews = useCallback(async (prodId?: number) => {
    const targetId = prodId || (product?.id ? Number(product.id) : null);
    if (!targetId) return;
    try {
      const data = await getProductReviewsApi(targetId);
      setReviews(data.reviews || []);
      setReviewStats(data.stats || { avg_rating: 0, total_reviews: 0 });
    } catch {
      // ignore
    }
  }, [product?.id]);

  useEffect(() => {
    if (product?.id) {
      fetchReviews(Number(product.id));
    }
  }, [product?.id, fetchReviews]);

  // Submit Review Handler
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk memberikan ulasan');
      return;
    }
    if (!reviewComment.trim()) {
      toast.error('Mohon tuliskan ulasan Anda');
      return;
    }
    if (!product?.id) return;

    setSubmittingReview(true);
    try {
      await createProductReviewApi(Number(product.id), {
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success('Ulasan berhasil dikirim!');
      setReviewComment('');
      setReviewRating(5);
      fetchReviews(Number(product.id));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirimkan ulasan');
    } finally {
      setSubmittingReview(false);
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk menyimpan ke Wishlist');
      return;
    }
    try {
      const res = await toggleWishlistCtx(product.id);
      setIsFavorite(res.inWishlist);
      toast.success(res.message);
    } catch {
      toast.error('Gagal memperbarui Wishlist');
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      await addToCart(product.id, selectedVariant?.id, quantity, {
        name: product.name,
        img_url: selectedVariant?.img_url || (product as any).img_url || (product as any).image,
        price: Number(product.price),
        size: selectedVariant?.size || 'Standard',
      });
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 3000);
      toast.success('Produk berhasil ditambahkan ke keranjang!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Gagal menambah ke keranjang');
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    try {
      await addToCart(product.id, selectedVariant?.id, quantity, {
        name: product.name,
        img_url: selectedVariant?.img_url || (product as any).img_url || (product as any).image,
        price: Number(product.price),
        size: selectedVariant?.size || 'Standard',
      });
      if (!user) {
        toast.info('Silakan login terlebih dahulu untuk checkout pesanan');
        navigate('/login?redirect=/checkout');
      } else {
        navigate('/checkout');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Gagal memproses pembelian');
    }
  };

  return {
    product,
    loading,
    errorMsg,
    selectedImage,
    setSelectedImage,
    galleryImages,
    selectedVariant,
    setSelectedVariant,
    quantity,
    setQuantity,
    addedSuccess,
    isFavorite,
    toggleWishlist,
    handleAddToCart,
    handleBuyNow,
    navigate,
    // Reviews
    reviews,
    reviewStats,
    reviewRating,
    setReviewRating,
    reviewComment,
    setReviewComment,
    submittingReview,
    handleSubmitReview,
    fetchReviews,
  };
};

export default useProductDetail;
