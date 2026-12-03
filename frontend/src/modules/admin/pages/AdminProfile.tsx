import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Info,
  SlidersHorizontal,
  ShieldCheck,
  LogOut,
  Camera,
  Loader2,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { StoreBranchesTab } from '../components/dashboard';
import { AdminProfileInfoTab } from '../components/profile/AdminProfileInfoTab';
import { AdminOperationsTab } from '../components/profile/AdminOperationsTab';
import { useAdminProfileModals } from '../hooks/useAdminProfileModals';
import { useUserPage, useProfilePage } from '../../user/hooks';
import {
  SecurityPage,
  Setup2FaModal,
  Disable2FaModal,
  LogoutConfirmModal,
  DeleteAccountModal,
} from '../../user';

type AdminProfileTab = 'profile' | 'store_address' | 'operations' | 'security';

const ADMIN_NAV_ITEMS: { id: AdminProfileTab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: 'Admin Information', icon: Info },
  { id: 'store_address', label: 'Store Address & Cabang', icon: MapPin },
  { id: 'operations', label: 'Store Operations', icon: SlidersHorizontal },
  { id: 'security', label: 'Security & 2FA', icon: ShieldCheck },
];

export const AdminProfile: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { currentUser, uploadingAvatar, handleAvatarUpload } = useUserPage();
  const { fullName } = useProfilePage();
  const modals = useAdminProfileModals();

  const [activeTab, setActiveTab] = useState<AdminProfileTab>('profile');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleAvatarUpload(file);
    e.target.value = '';
  };

  const displayName = fullName || 'Nexa Admin';
  const displayEmail = currentUser?.email || '';

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8 lg:py-10 font-body">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        {/* Navigasi Kembali ke Dashboard Admin */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200/90 text-xs font-bold text-gray-700 hover:text-black hover:border-black transition-all shadow-2xs cursor-pointer font-label"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Dashboard Admin</span>
          </button>
        </div>

        {/* 2-Column Exact Layout Matching UserProfile */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* LEFT SIDEBAR */}
          <div className="md:col-span-4 lg:col-span-3 bg-white rounded-3xl p-6 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 space-y-6">
            <div className="flex flex-col items-center text-center pt-2">
              <div className="relative mb-3">
                <div className="w-20 h-20 rounded-full bg-slate-200 border-2 border-white shadow-md flex items-center justify-center overflow-hidden">
                  {currentUser?.avatar_url ? (
                    <img
                      src={getImageUrl(currentUser.avatar_url)}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white flex items-center justify-center font-bold text-2xl font-headline">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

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
                  title="Ubah Foto Profil Admin"
                  className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-700 hover:text-sky-600 hover:border-sky-300 transition cursor-pointer disabled:opacity-60"
                >
                  {uploadingAvatar ? (
                    <Loader2 size={13} className="animate-spin text-sky-600" />
                  ) : (
                    <Camera size={13} />
                  )}
                </button>
              </div>

              <h2 className="text-base font-extrabold text-gray-900 font-headline tracking-tight">
                {displayName}
              </h2>
              <span className="text-xs text-gray-400 font-medium mt-0.5">
                {displayEmail}
              </span>
              <span className="mt-1 text-[11px] font-extrabold text-gray-900 font-label uppercase tracking-wider">
                Administrator
              </span>
            </div>

            {/* Admin Navigation Menu List */}
            <div className="space-y-1 pt-2">
              {ADMIN_NAV_ITEMS.map((item) => {
                const isSelected = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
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
                  </button>
                );
              })}

              {/* Sign Out Link */}
              <div className="pt-4 mt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => modals.setIsLogoutConfirmOpen(true)}
                  className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-gray-500 hover:text-rose-600 hover:bg-rose-50/60 transition-all text-xs font-medium font-label cursor-pointer"
                >
                  <LogOut size={18} className="text-gray-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT CONTENT AREA */}
          <div className="md:col-span-8 lg:col-span-9">
            <div className="bg-white rounded-3xl p-7 sm:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 min-h-[560px]">
              {activeTab === 'profile' && <AdminProfileInfoTab displayEmail={displayEmail} />}
              {activeTab === 'store_address' && <StoreBranchesTab />}
              {activeTab === 'operations' && <AdminOperationsTab />}
              {activeTab === 'security' && <SecurityPage />}
            </div>
          </div>
        </div>
      </div>

      <Setup2FaModal
        isOpen={modals.is2FaModalOpen}
        onClose={() => modals.setIs2FaModalOpen(false)}
        qrData={modals.qrData}
        verificationCode={modals.verificationCode}
        onVerificationCodeChange={modals.setVerificationCode}
        loading2Fa={modals.loading2Fa}
        error2Fa={modals.error2Fa}
        copiedKey={modals.copiedKey}
        onCopyKey={modals.copyManualKey}
        onSubmit={modals.handleConfirm2FaVerify}
      />

      <Disable2FaModal
        isOpen={modals.isDisableModalOpen}
        onClose={() => modals.setIsDisableModalOpen(false)}
        disableCode={modals.disableCode}
        onDisableCodeChange={modals.setDisableCode}
        loading2Fa={modals.loading2Fa}
        error2Fa={modals.error2Fa}
        onSubmit={modals.handleConfirm2FaDisable}
      />

      <LogoutConfirmModal
        isOpen={modals.isLogoutConfirmOpen}
        onClose={() => modals.setIsLogoutConfirmOpen(false)}
        displayName={displayName}
        loggingOut={modals.loggingOut}
        onConfirm={modals.handleConfirmLogout}
      />

      <DeleteAccountModal
        isOpen={modals.isDeleteAccountOpen}
        onClose={() => modals.setIsDeleteAccountOpen(false)}
        hasPassword={currentUser?.has_password ?? true}
        loading={modals.deletingAccount}
        error={modals.deleteAccountError}
        onConfirm={modals.handleConfirmDeleteAccount}
      />
    </div>
  );
};

export default AdminProfile;
