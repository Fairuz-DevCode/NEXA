import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';

export const useCartPage = () => {
  const { cartData, cartLoading, updateQuantity, removeItem } = useCart();
  const { currentUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleProceedCheckout = () => {
    if (!currentUser) {
      toast.info('Silakan login terlebih dahulu untuk melakukan checkout pesanan');
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  const items = cartData?.items || [];
  const totalHarga = cartData?.total_price || 0;

  return {
    items,
    totalHarga,
    cartLoading,
    updateQuantity,
    removeItem,
    handleProceedCheckout,
  };
};
