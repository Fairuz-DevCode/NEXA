import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../../../shared/services/api';
import { useToast } from '../../../shared/components/Toast';
import { useAuth } from '../../auth';
import { WishlistItem } from '../../../types';

export type { WishlistItem };

export interface WishlistContextType {
  items: WishlistItem[];
  loading: boolean;
  wishlistCount: number;
  handleRemove: (productId: number) => Promise<void>;
  toggleWishlist: (productId: number) => Promise<{ inWishlist: boolean; message: string }>;
  isInWishlist: (productId: number) => boolean;
  refetch: () => Promise<void>;
}

export const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  const toast = useToast();

  const fetchWishlist = useCallback(async () => {
    if (!currentUser) {
      setItems([]);
      return;
    }
    try {
      setLoading(true);
      const res = await API.get('/wishlist');
      setItems(res.data?.data || []);
    } catch {
      // Ignore initial fetch errors
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleRemove = async (productId: number) => {
    try {
      await API.post('/wishlist/toggle', { productId });
      setItems((prev) => prev.filter((item) => item.product_id !== productId));
      toast.success('Dihapus dari Wishlist');
    } catch {
      toast.error('Gagal menghapus produk');
    }
  };

  const toggleWishlist = async (productId: number) => {
    try {
      const res = await API.post('/wishlist/toggle', { productId });
      const inWishlist = Boolean(res.data?.data?.inWishlist);
      const message = res.data?.message || (inWishlist ? 'Added to wishlist' : 'Removed from wishlist');
      if (!inWishlist) {
        setItems((prev) => prev.filter((item) => item.product_id !== productId));
      } else {
        await fetchWishlist();
      }
      return { inWishlist, message };
    } catch (err: any) {
      throw err;
    }
  };

  const isInWishlist = useCallback(
    (productId: number) => items.some((item) => item.product_id === productId),
    [items]
  );

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        wishlistCount: items.length,
        handleRemove,
        toggleWishlist,
        isInWishlist,
        refetch: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

export default useWishlist;
