import { useWishlist } from '../context/WishlistContext';

export const useWishlistPage = () => {
  const { items, loading, handleRemove, wishlistCount } = useWishlist();

  return {
    items,
    loading,
    handleRemove,
    wishlistCount,
  };
};

export default useWishlistPage;
