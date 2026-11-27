import React, { useState, useEffect } from 'react';
import { MapPin, ArrowLeft } from 'lucide-react';
import {
  AddAddressModal,
  UserOrdersTab,
  ProfileWishlistTab,
  ProfileSidebarNav,
  ProfilePersonalInfoTab,
  ProfileAddressesTab,
  ProfileVouchersTab,
  ProfileSecurityTab,
  ProfileFeedbackTab,
  Setup2FaModal,
  Disable2FaModal,
  LogoutConfirmModal,
  DeleteAccountModal,
} from '../components';
import ConfirmModal from '../../../shared/components/ConfirmModal';
import { useUserProfile } from '../hooks/useUserProfile';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { Button } from '../../../shared';
import API, { api } from '../../../shared/services/api';
import { submitFeedback } from '../services/profileApi';
import { ProfileTabType } from '../constants';
import { AdminProfile } from '../../admin';

export const CustomerProfileView: React.FC = () => {
  const { logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const toast = useToast();

  const {
    currentUser,
    activeTab: initialHookTab,
    profileForm,
    setProfileForm,
    phoneError,
    setPhoneError,
    gender,
    setGender,
    birthDate,
    setBirthDate,
    preferredShoeSize,
    setPreferredShoeSize,
    preferredClothingSize,
    setPreferredClothingSize,
    preferredStyle,
    setPreferredStyle,
    notificationPrefs,
    setNotificationPrefs,
    profileSaving,
    profileSuccess,
    uploadingAvatar,
    handleAvatarUpload,
    handleSaveProfile,
    passwordForm,
    setPasswordForm,
    passwordSaving,
    passwordSuccess,
    handleChangePassword,
    sessionsInfo,
    loggingOutAll,
    handleLogoutAllSessions,
    exportingData,
    handleExportData,
    handleDeleteAccount,
    activeOrdersCount,
    vouchersData,
    loadingVouchers,
    loadVouchers,
    setActiveTab: setHookActiveTab,
    addresses,
    loadingAddresses,
    isAddModalOpen,
    setIsAddModalOpen,
    editingAddressId,
    newAddr,
    setNewAddr,
    handleOpenAddAddress,
    handleOpenEditAddress,
    handleAddAddress,
    handleDeleteAddress,
    deletingAddressId,
    isDeletingAddress,
    closeDeleteAddressModal,
    executeDeleteAddress,
    defaultAddressId,
    handleSetDefaultAddress,
    fromCheckout,
    navigate,
  } = useUserProfile();

  const [activeTab, setActiveTab] = useState<ProfileTabType>(() => {
    if (fromCheckout || initialHookTab === 'address') return 'address';
    if (initialHookTab === 'orders') return 'orders';
    if (initialHookTab === 'wishlist') return 'wishlist';
    if (initialHookTab === 'security') return 'security';
    if (initialHookTab === 'vouchers') return 'vouchers';
    if (initialHookTab === 'feedback') return 'feedback';
    return 'profile';
  });

  useEffect(() => {
    if (fromCheckout || initialHookTab === 'address') {
      setActiveTab('address');
    } else if (initialHookTab === 'orders') {
      setActiveTab('orders');
    } else if (initialHookTab === 'wishlist') {
      setActiveTab('wishlist');
    } else if (initialHookTab === 'security') {
      setActiveTab('security');
    } else if (initialHookTab === 'vouchers') {
      setActiveTab('vouchers');
    } else if (initialHookTab === 'feedback') {
      setActiveTab('feedback');
    }
  }, [fromCheckout, initialHookTab]);

  useEffect(() => {
    setHookActiveTab(activeTab);
    if (activeTab === 'vouchers') {
      loadVouchers();
    }
  }, [activeTab, setHookActiveTab, loadVouchers]);

  // Split name for First Name & Last Name
  const fullName = profileForm.name || currentUser?.name || (currentUser as any)?.username || '';
  const nameParts = fullName.trim().split(' ');
  const [firstName, setFirstName] = useState(nameParts[0] || '');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || '');

  useEffect(() => {
    if (fullName) {
      const parts = fullName.trim().split(' ');
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
    }
  }, [fullName]);

  const handleFirstNameChange = (val: string) => {
    setFirstName(val);
    setProfileForm({ ...profileForm, name: `${val} ${lastName}`.trim() });
  };

  const handleLastNameChange = (val: string) => {
    setLastName(val);
    setProfileForm({ ...profileForm, name: `${firstName} ${val}`.trim() });
  };

  // 2FA State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(
    Boolean(currentUser?.is_two_factor_enabled)
  );
  useEffect(() => {
    setTwoFactorEnabled(Boolean(currentUser?.is_two_factor_enabled));
  }, [currentUser?.is_two_factor_enabled]);

  const [is2FaModalOpen, setIs2FaModalOpen] = useState(false);
  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [qrData, setQrData] = useState<{ qrCode: string; manualKey: string } | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [loading2Fa, setLoading2Fa] = useState(false);
  const [error2Fa, setError2Fa] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  // Logout & Delete Account Modals
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');

  // Feedback State
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackCategory, setFeedbackCategory] = useState<string>('Produk & Kualitas');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [feedbackSending, setFeedbackSending] = useState(false);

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

  const handleConfirmDeleteAccount = async (payload: {
    currentPassword?: string;
    confirmText?: string;
  }) => {
    try {
      setDeletingAccount(true);
      setDeleteAccountError('');
      await handleDeleteAccount(payload);
      setIsDeleteAccountOpen(false);
    } catch (err: any) {
      setDeleteAccountError(err.response?.data?.message || 'Gagal menghapus akun');
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleStart2FaSetup = async () => {
    try {
      setLoading2Fa(true);
      setError2Fa('');
      const res = await api.post('/auth/2fa/setup');
      setQrData(res.data.payload);
      setVerificationCode('');
      setIs2FaModalOpen(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal memulai setup 2FA');
    } finally {
      setLoading2Fa(false);
    }
  };

  const handleConfirm2FaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode.trim()) return;
    try {
      setLoading2Fa(true);
      setError2Fa('');
      await api.post('/auth/2fa/verify', { token: verificationCode.trim() });
      setTwoFactorEnabled(true);
      setIs2FaModalOpen(false);
      toast.success('2FA Google Authenticator berhasil diaktifkan!');
    } catch (err: any) {
      setError2Fa(err.response?.data?.message || 'Kode verifikasi salah');
    } finally {
      setLoading2Fa(false);
    }
  };

  const handleConfirm2FaDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disableCode.trim()) return;
    try {
      setLoading2Fa(true);
      setError2Fa('');
      await api.post('/auth/2fa/disable', { token: disableCode.trim() });
      setTwoFactorEnabled(false);
      setIsDisableModalOpen(false);
      setDisableCode('');
      toast.info('2FA telah dinonaktifkan.');
    } catch (err: any) {
      setError2Fa(err.response?.data?.message || 'Kode 2FA salah');
    } finally {
      setLoading2Fa(false);
    }
  };

  const copyManualKey = () => {
    if (qrData?.manualKey) {
      navigator.clipboard.writeText(qrData.manualKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setFeedbackSending(true);
    try {
      await submitFeedback({
        category: feedbackCategory,
        rating: feedbackRating,
        message: feedbackMessage.trim(),
      });
      toast.success('Terima kasih atas ulasan dan masukan Anda!');
      setFeedbackMessage('');
    } catch (err: any) {
      console.error('Feedback error:', err);
      toast.error(
        err.response?.data?.message || 'Gagal mengirim feedback. Silakan coba lagi.'
      );
    } finally {
      setFeedbackSending(false);
    }
  };

  const displayName = fullName || 'Pelanggan NEXA';
  const displayEmail = currentUser?.email || '';

  return (
    <div className="min-h-screen bg-[#f8f9fa] py-8 lg:py-10 font-body">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        {/* Checkout Back Alert Banner */}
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

        {/* 2-Column Exact Layout as in Reference Image */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <ProfileSidebarNav
            displayName={displayName}
            displayEmail={displayEmail}
            avatarUrl={currentUser?.avatar_url}
            uploadingAvatar={uploadingAvatar}
            activeTab={activeTab}
            activeOrdersCount={activeOrdersCount}
            wishlistCount={wishlistCount}
            onSelectTab={setActiveTab}
            onUploadAvatar={handleAvatarUpload}
            onOpenLogoutModal={() => setIsLogoutConfirmOpen(true)}
          />

          {/* RIGHT CONTENT AREA */}
          <div className="md:col-span-8 lg:col-span-9">
            <div className="bg-white rounded-3xl p-7 sm:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 min-h-[560px]">
              {activeTab === 'profile' && (
                <ProfilePersonalInfoTab
                  firstName={firstName}
                  lastName={lastName}
                  displayEmail={displayEmail}
                  phone={profileForm.phone || ''}
                  phoneError={phoneError}
                  birthDate={birthDate}
                  gender={gender}
                  preferredShoeSize={preferredShoeSize}
                  preferredClothingSize={preferredClothingSize}
                  preferredStyle={preferredStyle}
                  notificationPrefs={notificationPrefs}
                  profileSaving={profileSaving}
                  profileSuccess={profileSuccess}
                  onFirstNameChange={handleFirstNameChange}
                  onLastNameChange={handleLastNameChange}
                  onPhoneChange={(phone) => {
                    setPhoneError('');
                    setProfileForm({ ...profileForm, phone });
                  }}
                  onBirthDateChange={setBirthDate}
                  onGenderChange={setGender}
                  onPreferredShoeSizeChange={setPreferredShoeSize}
                  onPreferredClothingSizeChange={setPreferredClothingSize}
                  onPreferredStyleChange={setPreferredStyle}
                  onNotificationPrefChange={(key, val) =>
                    setNotificationPrefs((prev) => ({ ...prev, [key]: val }))
                  }
                  onSave={handleSaveProfile}
                  onCancel={() => {
                    setPhoneError('');
                    setFirstName(nameParts[0] || '');
                    setLastName(nameParts.slice(1).join(' ') || '');
                  }}
                />
              )}

              {activeTab === 'orders' && <UserOrdersTab />}

              {activeTab === 'wishlist' && <ProfileWishlistTab />}

              {activeTab === 'address' && (
                <ProfileAddressesTab
                  addresses={addresses}
                  loadingAddresses={loadingAddresses}
                  defaultAddressId={defaultAddressId ?? undefined}
                  onOpenAddModal={handleOpenAddAddress}
                  onEditAddress={handleOpenEditAddress}
                  onSetDefaultAddress={handleSetDefaultAddress}
                  onDeleteAddress={handleDeleteAddress}
                />
              )}

              {activeTab === 'vouchers' && (
                <ProfileVouchersTab data={vouchersData} loading={loadingVouchers} />
              )}

              {activeTab === 'security' && (
                <ProfileSecurityTab
                  passwordForm={passwordForm}
                  passwordSaving={passwordSaving}
                  passwordSuccess={passwordSuccess}
                  twoFactorEnabled={twoFactorEnabled}
                  loading2Fa={loading2Fa}
                  hasPassword={currentUser?.has_password ?? true}
                  sessionsInfo={sessionsInfo}
                  loggingOutAll={loggingOutAll}
                  exportingData={exportingData}
                  onPasswordFormChange={(field, val) =>
                    setPasswordForm({ ...passwordForm, [field]: val })
                  }
                  onChangePassword={handleChangePassword}
                  onStart2FaSetup={handleStart2FaSetup}
                  onOpenDisable2Fa={() => setIsDisableModalOpen(true)}
                  onLogoutAllSessions={handleLogoutAllSessions}
                  onExportData={handleExportData}
                  onOpenDeleteAccountModal={() => {
                    setDeleteAccountError('');
                    setIsDeleteAccountOpen(true);
                  }}
                />
              )}

              {activeTab === 'feedback' && (
                <ProfileFeedbackTab
                  feedbackCategory={feedbackCategory}
                  feedbackRating={feedbackRating}
                  feedbackMessage={feedbackMessage}
                  feedbackSending={feedbackSending}
                  onCategoryChange={setFeedbackCategory}
                  onRatingChange={setFeedbackRating}
                  onMessageChange={setFeedbackMessage}
                  onSubmit={handleSubmitFeedback}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        form={newAddr}
        setForm={setNewAddr}
        onSubmit={handleAddAddress}
        isEditing={Boolean(editingAddressId)}
      />

      <Setup2FaModal
        isOpen={is2FaModalOpen}
        onClose={() => setIs2FaModalOpen(false)}
        qrData={qrData}
        verificationCode={verificationCode}
        onVerificationCodeChange={setVerificationCode}
        loading2Fa={loading2Fa}
        error2Fa={error2Fa}
        copiedKey={copiedKey}
        onCopyKey={copyManualKey}
        onSubmit={handleConfirm2FaVerify}
      />

      <Disable2FaModal
        isOpen={isDisableModalOpen}
        onClose={() => setIsDisableModalOpen(false)}
        disableCode={disableCode}
        onDisableCodeChange={setDisableCode}
        loading2Fa={loading2Fa}
        error2Fa={error2Fa}
        onSubmit={handleConfirm2FaDisable}
      />

      <LogoutConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        displayName={displayName}
        loggingOut={loggingOut}
        onConfirm={handleConfirmLogout}
      />

      <DeleteAccountModal
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        hasPassword={currentUser?.has_password ?? true}
        loading={deletingAccount}
        error={deleteAccountError}
        onConfirm={handleConfirmDeleteAccount}
      />

      {/* Modal Konfirmasi Hapus Alamat */}
      <ConfirmModal
        isOpen={!!deletingAddressId}
        onClose={closeDeleteAddressModal}
        onConfirm={executeDeleteAddress}
        loading={isDeletingAddress}
        variant="danger"
        title="Hapus Alamat Ini?"
        message={<p>Apakah Anda yakin ingin menghapus alamat pengiriman ini dari daftar Anda?</p>}
        subMessage="Tindakan ini tidak dapat dibatalkan."
        confirmText="Ya, Hapus Alamat"
        cancelText="Batal"
      />
    </div>
  );
};

export const UserProfile: React.FC = () => {
  const { currentUser } = useAuth();
  if (currentUser?.role === 'admin') {
    return <AdminProfile />;
  }
  return <CustomerProfileView />;
};

export default UserProfile;
