import React from 'react';
import { Outlet } from 'react-router-dom';
import { MapPin, ArrowLeft } from 'lucide-react';
import { SidebarNav, LogoutConfirmModal } from '../components';
import { useUserPage } from '../hooks/useUserPage';
import { Button } from '@/components/ui';
import { AdminProfile } from '@/features/admin';
import { useAuth } from '@/systems/session';

export const CustomerProfileView: React.FC = () => {
  const {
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
    fromCheckout,
    navigate,
  } = useUserPage();

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8 lg:py-10 font-body">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        {fromCheckout && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-blue-900 shadow-2xs">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Pilih atau tambahkan alamat pengiriman baru, lalu kembali ke proses checkout.
              </span>
            </div>
            <Button
              type="button"
              variant="blue"
              size="sm"
              onClick={() => navigate('/checkout')}
              icon={ArrowLeft}
              className="shrink-0"
            >
              Kembali ke Checkout
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <SidebarNav
            displayName={displayName}
            displayEmail={displayEmail}
            avatarUrl={currentUser?.avatar_url}
            uploadingAvatar={uploadingAvatar}
            activeTab={activeTab}
            activeOrdersCount={activeOrdersCount}
            wishlistCount={wishlistCount}
            onSelectTab={() => {}}
            onUploadAvatar={handleAvatarUpload}
            onOpenLogoutModal={() => setIsLogoutConfirmOpen(true)}
          />

          <div className="md:col-span-8 lg:col-span-9">
            <div className="bg-white rounded-3xl p-7 sm:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 min-h-[560px]">
              <Outlet />
            </div>
          </div>
        </div>
      </div>

      <LogoutConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        displayName={displayName}
        loggingOut={loggingOut}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
};

export const UserPage: React.FC = () => {
  const { currentUser } = useAuth();
  if (currentUser?.role === 'admin') {
    return <AdminProfile />;
  }
  return <CustomerProfileView />;
};

export default UserPage;
