import React, { useState, useEffect } from 'react';
import {
  User,
  ShieldCheck,
  MapPin,
  Save,
  CheckCircle2,
  Loader2,
  KeyRound,
  Plus,
  Trash2,
  QrCode,
  Copy,
  ShieldAlert,
  ArrowLeft,
  Check,
  Package,
  Heart,
  MessageSquare,
  HelpCircle,
  LogOut,
  ChevronRight,
  Shield,
  Star,
  Send,
  Calendar,
  Phone,
  Info,
} from 'lucide-react';
import Modal from '../../../shared/components/Modal';
import AddAddressModal from '../../checkout/components/AddAddressModal';
import { UserOrdersTab } from '../components/UserOrdersTab';
import { useUserProfile } from '../hooks/useUserProfile';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { api } from '../../../shared/services/api';

type TabType = 'profile' | 'orders' | 'address' | 'security' | 'feedback';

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

  const [activeTab, setActiveTab] = useState<TabType>(() => {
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

  // Sync first and last name to profileForm.name on change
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

  const navLinks = [
    { id: 'profile' as TabType, label: 'Personal Information', icon: Info },
    { id: 'orders' as TabType, label: 'My orders', icon: Package },
    { id: 'address' as TabType, label: 'Addresses', icon: MapPin },
    { id: 'security' as TabType, label: 'Security & 2FA', icon: ShieldCheck },
    { id: 'feedback' as TabType, label: 'Need Help / Feedback', icon: MessageSquare },
  ];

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
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5"
            >
              <ArrowLeft size={13} />
              <span>Kembali ke Checkout</span>
            </button>
          </div>
        )}

        {/* 2-Column Exact Layout as in Reference Image */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* ========================================================= */}
          {/* LEFT SIDEBAR: PROFILE SUMMARY & INTEGRATED NAV LINKS     */}
          {/* ========================================================= */}
          <div className="md:col-span-4 lg:col-span-3 bg-white rounded-3xl p-6 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 space-y-6">
            {/* User Profile Info Header */}
            <div className="flex flex-col items-center text-center pt-2">
              <div className="w-20 h-20 rounded-full bg-slate-200 border-2 border-white shadow-md flex items-center justify-center overflow-hidden mb-3">
                <div className="w-full h-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white flex items-center justify-center font-bold text-2xl font-headline">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              </div>
              <h2 className="text-base font-extrabold text-gray-900 font-headline tracking-tight">
                {displayName}
              </h2>
              <span className="text-xs text-gray-400 font-medium mt-0.5">
                {displayEmail}
              </span>
            </div>

            {/* Navigation Menu List */}
            <div className="space-y-1 pt-2">
              {navLinks.map((item) => {
                const isSelected = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all cursor-pointer text-left text-xs font-label ${
                      isSelected
                        ? 'border-l-4 border-sky-500 bg-sky-50/70 text-sky-700 font-bold shadow-2xs'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50/80 font-medium'
                    }`}
                  >
                    <Icon
                      size={18}
                      className={isSelected ? 'text-sky-600' : 'text-gray-400'}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {/* Sign Out Button */}
              <div className="pt-4 mt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsLogoutConfirmOpen(true)}
                  className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50/50 transition-all cursor-pointer text-left text-xs font-label font-medium"
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT CONTENT AREA: ELEVATED CARD MATCHING REFERENCE UI   */}
          {/* ========================================================= */}
          <div className="md:col-span-8 lg:col-span-9">
            <div className="bg-white rounded-3xl p-7 sm:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-200/80 min-h-[560px]">
              {/* TAB 1: PERSONAL INFORMATION */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {/* Card Header with Shield Glow Icon */}
                  <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                    <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
                      <Shield size={28} className="stroke-[1.8]" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
                        Personal Information
                      </h1>
                      <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-xl">
                        Perbarui rincian akun dan informasi kontak pribadi Anda untuk kemudahan verifikasi dan pengiriman pesanan.
                      </p>
                    </div>
                  </div>

                  {profileSuccess && (
                    <div className="flex items-center gap-2 p-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-label font-bold">
                      <CheckCircle2 size={16} />
                      <span>Data profil berhasil disimpan!</span>
                    </div>
                  )}

                  {/* Form with Outlined Cutout Labels matching Reference Image */}
                  <form onSubmit={handleSaveProfile} className="space-y-6 pt-2">
                    {/* Row 1: First Name & Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="relative">
                        <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
                          First name
                        </label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => handleFirstNameChange(e.target.value)}
                          placeholder="First name"
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
                        />
                      </div>

                      <div className="relative">
                        <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
                          Last name
                        </label>
                        <input
                          type="text"
                          value={lastName}
                          onChange={(e) => handleLastNameChange(e.target.value)}
                          placeholder="Last name"
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
                        />
                      </div>
                    </div>

                    {/* Row 2: Email */}
                    <div className="relative">
                      <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
                        Email
                      </label>
                      <input
                        type="email"
                        value={displayEmail}
                        disabled
                        className="w-full px-4 py-3 border border-gray-200 bg-gray-50/50 rounded-xl text-xs sm:text-sm text-gray-500 cursor-not-allowed outline-none"
                      />
                    </div>

                    {/* Row 3: Phone & Birth Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Phone with Country Flag */}
                      <div className="relative flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 transition">
                        <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label z-10">
                          Phone Number
                        </label>
                        <div className="flex items-center gap-1.5 pl-3.5 pr-2 py-3 bg-gray-50 border-r border-gray-200 text-xs font-semibold text-gray-600 shrink-0">
                          <span>🇮🇩 (+62)</span>
                        </div>
                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          placeholder="812-3456-7890"
                          className="w-full px-3 py-3 text-xs sm:text-sm text-gray-800 outline-none"
                        />
                      </div>

                      {/* Date of Birth */}
                      <div className="relative">
                        <label className="absolute -top-2.5 left-3.5 bg-white px-1.5 text-[11px] font-semibold text-gray-400 font-label">
                          Date of Birth
                        </label>
                        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden px-3.5 py-3 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 transition">
                          <input
                            type="date"
                            value={birthDate}
                            onChange={(e) => setBirthDate(e.target.value)}
                            className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 4: Gender Selector matching reference image */}
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setGender('male')}
                        className={`w-28 py-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
                          gender === 'male'
                            ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        {gender === 'male' && (
                          <div className="absolute top-1.5 right-1.5">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                        <span className="text-xl">♂</span>
                        <span className="text-xs font-label font-bold">Male</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setGender('female')}
                        className={`w-28 py-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
                          gender === 'female'
                            ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        {gender === 'female' && (
                          <div className="absolute top-1.5 right-1.5">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                        <span className="text-xl">♀</span>
                        <span className="text-xs font-label font-bold">Female</span>
                      </button>
                    </div>

                    {/* Notice text */}
                    <p className="text-[11px] text-gray-400 leading-relaxed font-body pt-1">
                      In order to access all features of the service, please ensure your account details are accurate.
                      You may use it for buying items and also for shipping processes.
                    </p>

                    {/* Buttons: Save and Cancel */}
                    <div className="flex items-center gap-3 pt-3">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {profileSaving ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            <span>Saving...</span>
                          </>
                        ) : (
                          <span>Save</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setFirstName(nameParts[0] || '');
                          setLastName(nameParts.slice(1).join(' ') || '');
                        }}
                        className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-label font-bold text-xs rounded-xl transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 2: MY ORDERS */}
              {activeTab === 'orders' && <UserOrdersTab />}

              {/* TAB 3: ADDRESSES */}
              {activeTab === 'address' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
                        <MapPin size={28} className="stroke-[1.8]" />
                      </div>
                      <div>
                        <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
                          Addresses
                        </h1>
                        <p className="text-xs text-gray-400 mt-1">
                          Kelola alamat pengiriman pesanan produk streetwear Anda
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(true)}
                      className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-label font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    >
                      <Plus size={14} />
                      <span>Add New Address</span>
                    </button>
                  </div>

                  {loadingAddresses ? (
                    <div className="py-12 flex justify-center items-center">
                      <Loader2 size={24} className="animate-spin text-gray-400" />
                    </div>
                  ) : addresses.length === 0 ? (
                    <div className="py-14 text-center border-2 border-dashed border-gray-200 rounded-2xl">
                      <MapPin size={32} className="mx-auto text-gray-400 mb-2" />
                      <h4 className="text-sm font-bold text-gray-800 mb-1">
                        Belum Ada Alamat Tersimpan
                      </h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                        Tambahkan alamat Anda untuk mempermudah perhitungan ongkir Biteship saat checkout.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsAddModalOpen(true)}
                        className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl transition cursor-pointer"
                      >
                        + Tambah Alamat Sekarang
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {addresses.map((addr) => {
                        const isDefault = String(addr.id) === String(defaultAddressId);
                        return (
                          <div
                            key={addr.id}
                            className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                              isDefault
                                ? 'border-sky-500 bg-sky-50/20 ring-1 ring-sky-500 shadow-2xs'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="font-bold text-xs font-headline text-gray-900">
                                  {addr.label || 'Alamat Penerima'}
                                </span>
                                {isDefault && (
                                  <span className="text-[10px] font-label font-bold px-2 py-0.5 rounded-full bg-sky-500 text-white">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-800 font-semibold mb-1">
                                Telp: {addr.phone}
                              </p>
                              <p className="text-xs text-gray-600 leading-relaxed font-body">
                                {addr.street_address}, {addr.city}, {addr.postal_code}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                              {!isDefault ? (
                                <button
                                  type="button"
                                  onClick={() => handleSetDefaultAddress(addr.id!)}
                                  className="text-xs font-label font-bold text-sky-600 hover:underline cursor-pointer"
                                >
                                  Set as Default
                                </button>
                              ) : (
                                <span className="text-[11px] text-gray-400 font-label">
                                  Alamat Utama
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteAddress(addr.id!)}
                                className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                title="Hapus Alamat"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SECURITY & 2FA */}
              {activeTab === 'security' && (
                <div className="space-y-8">
                  <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                    <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
                      <ShieldCheck size={28} className="stroke-[1.8]" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
                        Security & Password
                      </h1>
                      <p className="text-xs text-gray-400 mt-1">
                        Lindungi akun Anda dengan kata sandi kuat dan Google Authenticator 2FA
                      </p>
                    </div>
                  </div>

                  {passwordSuccess && (
                    <div className="flex items-center gap-2 p-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-label font-bold">
                      <CheckCircle2 size={16} />
                      <span>Kata sandi berhasil diperbarui!</span>
                    </div>
                  )}

                  {/* Password Form */}
                  <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwordForm.oldPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={passwordSaving}
                      className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl transition flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      {passwordSaving ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
                      <span>Update Password</span>
                    </button>
                  </form>

                  {/* 2FA Card */}
                  <div className="pt-6 border-t border-gray-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold font-headline text-gray-900">
                          Two-Factor Authentication (2FA)
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Proteksi login tambahan via aplikasi Google Authenticator
                        </p>
                      </div>

                      {twoFactorEnabled ? (
                        <button
                          type="button"
                          onClick={() => setIsDisableModalOpen(true)}
                          className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-label font-bold transition cursor-pointer"
                        >
                          Disable 2FA
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStart2FaSetup}
                          disabled={loading2Fa}
                          className="px-4 py-2 rounded-xl bg-sky-500 text-white hover:bg-sky-600 text-xs font-label font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          {loading2Fa ? <Loader2 size={13} className="animate-spin" /> : <QrCode size={14} />}
                          <span>Enable 2FA</span>
                        </button>
                      )}
                    </div>

                    <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-center gap-3">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          twoFactorEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'
                        }`}
                      />
                      <span className="text-xs text-gray-700 font-label">
                        Status:{' '}
                        <strong className={twoFactorEnabled ? 'text-emerald-700' : 'text-gray-500'}>
                          {twoFactorEnabled ? 'Active & Protected' : 'Inactive'}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: NEED HELP & FEEDBACK */}
              {activeTab === 'feedback' && (
                <div className="space-y-6 max-w-xl">
                  <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                    <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
                      <MessageSquare size={28} className="stroke-[1.8]" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
                        Need Help & Feedback
                      </h1>
                      <p className="text-xs text-gray-400 mt-1">
                        Sampaikan pertanyaan atau masukan untuk layanan NEXA Streetwear
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmitFeedback} className="space-y-4">
                    <div>
                      <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
                        Feedback Category
                      </label>
                      <select
                        value={feedbackCategory}
                        onChange={(e) => setFeedbackCategory(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
                      >
                        <option value="Produk & Kualitas">Produk & Kualitas Sepatu</option>
                        <option value="Pengiriman & Kurir">Pengiriman & Kurir (Biteship)</option>
                        <option value="Pembayaran">Pembayaran (Midtrans Gateway)</option>
                        <option value="Tampilan & UI">Tampilan & Pengalaman Website</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
                        Rating Experience
                      </label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setFeedbackRating(star)}
                            className="p-1 cursor-pointer transition hover:scale-110"
                          >
                            <Star
                              size={22}
                              className={
                                star <= feedbackRating
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-gray-300'
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
                        Your Message
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={feedbackMessage}
                        onChange={(e) => setFeedbackMessage(e.target.value)}
                        placeholder="Tuliskan pengalaman atau kendala yang Anda alami..."
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={feedbackSending}
                      className="px-7 py-3 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl transition flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      {feedbackSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                      <span>Submit Feedback</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Add Address with Leaflet Map */}
      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        form={newAddr}
        setForm={setNewAddr}
        onSubmit={handleAddAddress}
      />

      {/* Modal Aktivasi 2FA Google Authenticator */}
      <Modal isOpen={is2FaModalOpen} onClose={() => setIs2FaModalOpen(false)} title="Setup 2FA Google Authenticator">
        <form onSubmit={handleConfirm2FaVerify} className="space-y-4 font-body">
          <p className="text-xs text-gray-600">
            Pindai gambar QR Code di bawah menggunakan aplikasi <strong>Google Authenticator</strong> di ponsel Anda.
          </p>

          {qrData?.qrCode && (
            <div className="flex justify-center p-4 bg-white border border-gray-200 rounded-2xl shadow-xs">
              <img src={qrData.qrCode} alt="2FA QR Code" className="w-48 h-48 object-contain" />
            </div>
          )}

          {qrData?.manualKey && (
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-gray-500 uppercase block font-label font-bold">Kunci Manual:</span>
                <span className="font-mono font-bold text-gray-900 select-all">{qrData.manualKey}</span>
              </div>
              <button
                type="button"
                onClick={copyManualKey}
                className="p-1.5 hover:bg-gray-200 rounded-lg transition cursor-pointer text-gray-700"
                title="Salin Kunci"
              >
                {copiedKey ? <CheckCircle2 size={16} className="text-emerald-600" /> : <Copy size={16} />}
              </button>
            </div>
          )}

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Masukkan 6-Digit Kode Verifikasi
            </label>
            <input
              type="text"
              maxLength={6}
              required
              autoFocus
              placeholder="000000"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
              className="w-full text-center tracking-widest text-xl font-bold font-mono py-2.5 px-3 border border-gray-300 rounded-xl focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          {error2Fa && (
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-label border border-rose-200">
              {error2Fa}
            </div>
          )}

          <button
            type="submit"
            disabled={loading2Fa || verificationCode.length < 6}
            className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold rounded-xl text-xs flex justify-center items-center gap-2 transition disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {loading2Fa ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
            <span>Verifikasi & Aktifkan 2FA</span>
          </button>
        </form>
      </Modal>

      {/* Modal Nonaktifkan 2FA */}
      <Modal isOpen={isDisableModalOpen} onClose={() => setIsDisableModalOpen(false)} title="Konfirmasi Nonaktifkan 2FA">
        <form onSubmit={handleConfirm2FaDisable} className="space-y-4 font-body">
          <div className="flex items-start gap-3 p-3 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-xs">
            <ShieldAlert size={18} className="shrink-0 text-amber-600 mt-0.5" />
            <span>
              Menonaktifkan 2FA akan mengurangi lapisan perlindungan akun Anda. Masukkan kode 6-digit saat ini untuk konfirmasi.
            </span>
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Kode Google Authenticator Saat Ini
            </label>
            <input
              type="text"
              maxLength={6}
              required
              autoFocus
              placeholder="000000"
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ''))}
              className="w-full text-center tracking-widest text-xl font-bold font-mono py-2.5 px-3 border border-gray-300 rounded-xl focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          {error2Fa && (
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-label border border-rose-200">
              {error2Fa}
            </div>
          )}

          <button
            type="submit"
            disabled={loading2Fa || disableCode.length < 6}
            className="w-full py-2.5 bg-rose-600 text-white font-label font-bold rounded-xl text-xs flex justify-center items-center gap-2 hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {loading2Fa ? <Loader2 size={16} className="animate-spin" /> : <ShieldAlert size={16} />}
            <span>Konfirmasi Nonaktifkan</span>
          </button>
        </form>
      </Modal>

      {/* Modal Konfirmasi Logout */}
      <Modal isOpen={isLogoutConfirmOpen} onClose={() => setIsLogoutConfirmOpen(false)} title="Konfirmasi Keluar">
        <div className="space-y-4 font-body text-xs">
          <p className="text-gray-600 leading-relaxed">
            Apakah Anda yakin ingin keluar dari akun <strong>{displayName}</strong>?
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsLogoutConfirmOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-xl font-label font-bold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmLogout}
              disabled={loggingOut}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-label font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {loggingOut ? <Loader2 size={13} className="animate-spin" /> : <LogOut size={13} />}
              <span>Keluar Sekarang</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserProfile;
