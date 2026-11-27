import React, { useRef } from 'react';
import { LogOut, Camera, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PROFILE_NAV_LINKS, ProfileTabType } from '../../constants';
import { ProfileSidebarNavProps } from '../../../../types';
import { getImageUrl } from '../../../../shared/utils/imageUrl';

// ==========================================
// 1. SUB-KOMPONEN: USER PROFILE CARD (AVATAR, NAMA, EMAIL)
// ==========================================
interface NavUserCardProps {
  displayName: string;
  displayEmail: string;
  avatarUrl?: string | null;
  uploadingAvatar?: boolean;
  onUploadAvatar?: (file: File) => void;
}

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
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              title="Ubah Foto Profil"
              className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-700 hover:text-sky-600 hover:border-sky-300 transition cursor-pointer disabled:opacity-60"
            >
              {uploadingAvatar ? (
                <Loader2 size={13} className="animate-spin text-sky-600" />
              ) : (
                <Camera size={13} />
              )}
            </button>
          </>
        )}
      </div>

      <h2 className="text-base font-extrabold text-gray-900 font-headline tracking-tight">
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
interface NavMenuListProps {
  activeTab: string;
  activeOrdersCount: number;
  wishlistCount: number;
  onSelectTab: (tab: ProfileTabType) => void;
}

const NavMenuList: React.FC<NavMenuListProps> = ({
  activeTab,
  activeOrdersCount,
  wishlistCount,
  onSelectTab,
}) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-1 pt-2">
      {PROFILE_NAV_LINKS.map((item) => {
        const isSelected = activeTab === item.id;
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
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer text-left text-xs font-label ${
              isSelected
                ? 'border-l-4 border-sky-500 bg-sky-50/70 text-sky-700 font-bold shadow-2xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50/80 font-medium'
            }`}
          >
            <span className="flex items-center gap-3.5">
              <Icon
                size={18}
                className={isSelected ? 'text-sky-600' : 'text-gray-400'}
              />
              <span>{item.label}</span>
            </span>

            {badgeCount > 0 && (
              <span
                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                  isSelected
                    ? 'bg-sky-500 text-white'
                    : 'bg-blue-50 text-blue-600'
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
const NavLogoutButton: React.FC<{ onOpenLogoutModal: () => void }> = ({
  onOpenLogoutModal,
}) => (
  <div className="pt-4 mt-4 border-t border-gray-100">
    <button
      type="button"
      onClick={onOpenLogoutModal}
      className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50/50 transition-all cursor-pointer text-left text-xs font-label font-medium"
    >
      <LogOut size={18} />
      <span>Sign Out</span>
    </button>
  </div>
);

// ==========================================
// 4. KOMPONEN UTAMA (ORKESTRATOR DI PALING BAWAH)
// ==========================================
export const ProfileSidebarNav: React.FC<ProfileSidebarNavProps> = ({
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
