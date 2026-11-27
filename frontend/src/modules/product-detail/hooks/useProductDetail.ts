import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, getBySlugPath } from '../../catalog';
import { useCart } from '../../cart';
import { useAuth } from '../../auth';
import { useWishlist } from '../../profile';
import { useToast } from '../../../shared/components/Toast';
import { getImageUrl } from '../../../shared/utils/imageUrl';

export const useProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { toggleWishlist: toggleWishlistCtx, isInWishlist } = useWishlist();
  const toast = useToast();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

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

  useEffect(() => {
    if (product?.id) {
      setIsFavorite(isInWishlist(product.id));
    }
  }, [product?.id, isInWishlist]);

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
  };
};
