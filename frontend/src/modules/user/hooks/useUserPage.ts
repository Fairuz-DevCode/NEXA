import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { uploadUserAvatar, getOrderHistory, getUserProfile } from '../services/userApi';
import { useWishlist } from '../context/WishlistContext';

export const useUserPage = () => {
  const { currentUser, syncUser, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const fromParam = searchParams.get('from');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [activeOrdersCount, setActiveOrdersCount] = useState(0);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Sync profile & active orders
  useEffect(() => {
    let mounted = true;
    getUserProfile()
      .then((fresh) => {
        if (mounted && fresh) syncUser(fresh);
      })
      .catch(() => {});

    if (currentUser?.role !== 'admin') {
      getOrderHistory({ page: 1, limit: 1 })
        .then((res) => {
          if (mounted && res?.counts) {
            const ongoing =
              (res.counts.PENDING || 0) +
              (res.counts.PROCESSING || 0) +
              (res.counts.SHIPPED || 0);
            setActiveOrdersCount(ongoing);
          }
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, [currentUser?.role, syncUser]);

  // Tab routing redirect for legacy ?tab=xxx
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      const tabRouteMap: Record<string, string> = {
        profile: '/profile/personal',
        orders: '/profile/orders',
        wishlist: '/profile/wishlist',
        address: '/profile/addresses',
        vouchers: '/profile/vouchers',
        security: '/profile/security',
        feedback: '/profile/feedback',
      };
      if (tabRouteMap[tabParam]) {
        navigate(tabRouteMap[tabParam], { replace: true });
      }
    }
  }, [searchParams, navigate]);

  const currentPath = location.pathname;
  const activeTab = currentPath.includes('/orders')
    ? 'orders'
    : currentPath.includes('/wishlist')
    ? 'wishlist'
    : currentPath.includes('/addresses')
    ? 'address'
    : currentPath.includes('/vouchers')
    ? 'vouchers'
    : currentPath.includes('/security')
    ? 'security'
    : currentPath.includes('/feedback')
    ? 'feedback'
    : 'profile';

  const handleAvatarUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran foto profil maksimal 5MB');
      return;
    }
    try {
      setUploadingAvatar(true);
      const updated = await uploadUserAvatar(file);
      syncUser({ ...currentUser, ...updated });
      toast.success('Foto profil berhasil diperbarui!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Gagal mengunggah foto profil');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleConfirmLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      toast.success('Berhasil keluar dari akun');
      navigate('/login');
    } catch (err: any) {
      toast.error('Gagal logout: ' + (err.message || 'Terjadi kesalahan'));
    } finally {
      setLoggingOut(false);
      setIsLogoutConfirmOpen(false);
    }
  };

  const displayName = currentUser?.name || (currentUser as any)?.username || 'Pelanggan NEXA';
  const displayEmail = currentUser?.email || '';

  return {
    currentUser,
    displayName,
    displayEmail,
    activeTab,
    activeOrdersCount,
    wishlistCount,
    uploadingAvatar,
    handleAvatarUpload,
    isLogoutConfirmOpen,
    setIsLogoutConfirmOpen,
    loggingOut,
    handleConfirmLogout,
    fromCheckout: fromParam === 'checkout',
    navigate,
  };
};

export default useUserPage;
