import { useState, useEffect } from 'react';
import { api } from '../../../shared/services/api';
import { useToast } from '../../../shared/components/Toast';
import { WishlistItem } from '../../../types';

export type { WishlistItem };

export const useWishlist = () => {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const res = await api.get('/wishlist');
      setItems(res.data?.data || []);
    } catch {
      toast.error('Gagal memuat daftar wishlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId: number) => {
    try {
      await api.post('/wishlist/toggle', { productId });
      setItems((prev) => prev.filter((item) => item.product_id !== productId));
      toast.success('Dihapus dari Wishlist');
    } catch {
      toast.error('Gagal menghapus produk');
    }
  };

  return {
    items,
    loading,
    handleRemove,
    refetch: fetchWishlist,
  };
};
