import React, { useRef } from 'react';
import { LogOut, Camera, Loader2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PROFILE_NAV_LINKS, ProfileTabType } from '../definitions';
import { SidebarNavProps, NavUserCardProps, NavMenuListProps } from '@/types';
import { getImageUrl } from '@/lib/image-url';

// ==========================================
// 1. SUB-KOMPONEN: USER PROFILE CARD (AVATAR, NAMA, EMAIL)
// ==========================================
const NavUserCard: React.FC<NavUserCardProps> = ({
  displayName,
  displayEmail,
  avatarUrl,
  uploadingAvatar,
  onUploadAvatar,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadAvatar) {
      onUploadAvatar(file);
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-col items-center text-center pt-2">
      <div className="relative mb-3">
        <div className="w-20 h-20 rounded-full bg-slate-200 border-2 border-white shadow-md flex items-center justify-center overflow-hidden">
          {avatarUrl ? (
            <img
              src={getImageUrl(avatarUrl)}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white flex items-center justify-center font-bold text-2xl font-headline">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {onUploadAvatar && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute bottom-0 right-0 p-1.5 bg-sky-500 hover:bg-sky-600 text-white rounded-full shadow-md transition-all cursor-pointer disabled:opacity-50"
              title="Ganti Foto Profil"
            >
              {uploadingAvatar ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Camera size={13} />
              )}
            </button>
          </>
        )}
      </div>

      <h2 className="text-sm font-bold font-headline text-gray-900 truncate max-w-[200px]">
        {displayName}
      </h2>
      <span className="text-xs text-gray-400 font-medium mt-0.5">
        {displayEmail}
      </span>
    </div>
  );
};

// ==========================================
// 2. SUB-KOMPONEN: DAFTAR MENU NAVIGASI
// ==========================================
const NavMenuList: React.FC<NavMenuListProps> = ({
  activeTab,
  activeOrdersCount,
  wishlistCount,
  onSelectTab,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="space-y-1 pt-2">
      {PROFILE_NAV_LINKS.map((item) => {
        const isSelected = item.routeTo
          ? (location.pathname === item.routeTo ||
            (item.routeTo === '/profile/personal' && location.pathname === '/profile'))
          : activeTab === item.id;
        const Icon = item.icon;
        const badgeCount =
          item.id === 'orders'
            ? activeOrdersCount
            : item.id === 'wishlist'
            ? wishlistCount
            : 0;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.routeTo) {
                navigate(item.routeTo);
              } else {
                onSelectTab(item.id as ProfileTabType);
              }
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-label font-bold transition-all cursor-pointer text-left ${
              isSelected
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-gray-600 hover:bg-gray-100/70 dark:hover:bg-slate-800/70 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon
                size={16}
                className={isSelected ? 'text-white' : 'text-gray-400'}
              />
              <span>{item.label}</span>
            </div>

            {badgeCount > 0 && (
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold transition-colors ${
                  isSelected
                    ? 'bg-white text-sky-600'
                    : 'bg-sky-100 text-sky-600'
                }`}
              >
                {badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

// ==========================================
// 3. SUB-KOMPONEN: TOMBOL SIGN OUT
// ==========================================
interface NavLogoutButtonProps {
  onOpenLogoutModal: () => void;
}

const NavLogoutButton: React.FC<NavLogoutButtonProps> = ({ onOpenLogoutModal }) => (
  <div className="pt-4 mt-4 border-t border-gray-100">
    <button
      type="button"
      onClick={onOpenLogoutModal}
      className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-all cursor-pointer text-left text-xs font-label font-bold shadow-xs"
    >
      <LogOut size={18} />
      <span>Sign Out</span>
    </button>
  </div>
);

// ==========================================
// 4. KOMPONEN UTAMA (ORKESTRATOR DI PALING BAWAH)
// ==========================================
export const SidebarNav: React.FC<SidebarNavProps> = ({
  displayName,
  displayEmail,
  avatarUrl,
  uploadingAvatar,
  activeTab,
  activeOrdersCount = 0,
  wishlistCount = 0,
  onSelectTab,
  onUploadAvatar,
  onOpenLogoutModal,
}) => {
  return (
    <div className="md:col-span-4 lg:col-span-3 bg-white rounded-3xl p-6 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 space-y-6">
      {/* 1. User Profile Info */}
      <NavUserCard
        displayName={displayName}
        displayEmail={displayEmail}
        avatarUrl={avatarUrl}
        uploadingAvatar={uploadingAvatar}
        onUploadAvatar={onUploadAvatar}
      />

      {/* 2. Menu Items & Logout */}
      <div>
        <NavMenuList
          activeTab={activeTab}
          activeOrdersCount={activeOrdersCount}
          wishlistCount={wishlistCount}
          onSelectTab={onSelectTab}
        />
        <NavLogoutButton onOpenLogoutModal={onOpenLogoutModal} />
      </div>
    </div>
  );
};

export { SidebarNav as ProfileSidebarNav };
export default SidebarNav;
