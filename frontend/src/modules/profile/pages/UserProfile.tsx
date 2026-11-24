import React, { useState, useEffect } from 'react';
import { MapPin, ArrowLeft } from 'lucide-react';
import AddAddressModal from '../components/AddAddressModal';
import { UserOrdersTab } from '../components/UserOrdersTab';
import { ProfileSidebarNav } from '../components/ProfileSidebarNav';
import { ProfilePersonalInfoTab } from '../components/ProfilePersonalInfoTab';
import { ProfileAddressesTab } from '../components/ProfileAddressesTab';
import { ProfileSecurityTab } from '../components/ProfileSecurityTab';
import { ProfileFeedbackTab } from '../components/ProfileFeedbackTab';
import {
  Setup2FaModal,
  Disable2FaModal,
  LogoutConfirmModal,
} from '../components/ProfileModals';
import { useUserProfile } from '../hooks/useUserProfile';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { Button } from '../../../shared';
import { api } from '../../../shared/services/api';
import { ProfileTabType } from '../constants';

export const UserProfile: React.FC = () => {
  const { logout } = useAuth();
  const toast = useToast();

  const {
    currentUser,
    activeTab: initialHookTab,
    profileForm,
    setProfileForm,
    profileSaving,
    profileSuccess,
    handleSaveProfile,
    passwordForm,
    setPasswordForm,
    passwordSaving,
    passwordSuccess,
    handleChangePassword,
    addresses,
    loadingAddresses,
    isAddModalOpen,
    setIsAddModalOpen,
    newAddr,
    setNewAddr,
    handleAddAddress,
    handleDeleteAddress,
    defaultAddressId,
    handleSetDefaultAddress,
    fromCheckout,
    navigate,
  } = useUserProfile();

  const [activeTab, setActiveTab] = useState<ProfileTabType>(() => {
    if (fromCheckout || initialHookTab === 'address') return 'address';
    if (initialHookTab === 'orders') return 'orders';
    if (initialHookTab === 'security') return 'security';
    return 'profile';
  });

  useEffect(() => {
    if (fromCheckout || initialHookTab === 'address') {
      setActiveTab('address');
    } else if (initialHookTab === 'orders') {
      setActiveTab('orders');
    } else if (initialHookTab === 'security') {
      setActiveTab('security');
    }
  }, [fromCheckout, initialHookTab]);

  // Split name for First Name & Last Name
  const fullName = profileForm.name || currentUser?.name || (currentUser as any)?.username || '';
  const nameParts = fullName.trim().split(' ');
  const [firstName, setFirstName] = useState(nameParts[0] || '');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || '');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [birthDate, setBirthDate] = useState('1998-05-14');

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
  const [is2FaModalOpen, setIs2FaModalOpen] = useState(false);
  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [qrData, setQrData] = useState<{ qrCode: string; manualKey: string } | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [loading2Fa, setLoading2Fa] = useState(false);
  const [error2Fa, setError2Fa] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  // Logout Confirmation Modal
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setFeedbackSending(true);
    setTimeout(() => {
      setFeedbackSending(false);
      toast.success('Terima kasih atas ulasan dan masukan Anda!');
      setFeedbackMessage('');
    }, 600);
  };

  const displayName = fullName || 'Fairuz Irhab';
  const displayEmail = currentUser?.email || 'fairuzefendi11@gmail.com';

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
            activeTab={activeTab}
            onSelectTab={setActiveTab}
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
                  birthDate={birthDate}
                  gender={gender}
                  profileSaving={profileSaving}
                  profileSuccess={profileSuccess}
                  onFirstNameChange={handleFirstNameChange}
                  onLastNameChange={handleLastNameChange}
                  onPhoneChange={(phone) => setProfileForm({ ...profileForm, phone })}
                  onBirthDateChange={setBirthDate}
                  onGenderChange={setGender}
                  onSave={handleSaveProfile}
                  onCancel={() => {
                    setFirstName(nameParts[0] || '');
                    setLastName(nameParts.slice(1).join(' ') || '');
                  }}
                />
              )}

              {activeTab === 'orders' && <UserOrdersTab />}

              {activeTab === 'address' && (
                <ProfileAddressesTab
                  addresses={addresses}
                  loadingAddresses={loadingAddresses}
                  defaultAddressId={defaultAddressId}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  onSetDefaultAddress={handleSetDefaultAddress}
                  onDeleteAddress={handleDeleteAddress}
                />
              )}

              {activeTab === 'security' && (
                <ProfileSecurityTab
                  passwordForm={passwordForm}
                  passwordSaving={passwordSaving}
                  passwordSuccess={passwordSuccess}
                  twoFactorEnabled={twoFactorEnabled}
                  loading2Fa={loading2Fa}
                  onPasswordFormChange={(field, val) =>
                    setPasswordForm({ ...passwordForm, [field]: val })
                  }
                  onChangePassword={handleChangePassword}
                  onStart2FaSetup={handleStart2FaSetup}
                  onOpenDisable2Fa={() => setIsDisableModalOpen(true)}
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
    </div>
  );
};

export default UserProfile;
