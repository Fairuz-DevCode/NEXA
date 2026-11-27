import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Info,
  SlidersHorizontal,
  ShieldCheck,
  LogOut,
  Camera,
  Loader2,
  CheckCircle2,
  Check,
  Bell,
  ExternalLink,
  Box,
  ShoppingBasket,
  Tag,
  LayoutDashboard,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { StoreBranchesTab } from '../components/StoreBranchesTab';
import { useUserProfile } from '../../profile/hooks/useUserProfile';
import {
  ProfileSecurityTab,
  Setup2FaModal,
  Disable2FaModal,
  LogoutConfirmModal,
  DeleteAccountModal,
} from '../../profile/components';
import { api } from '../../../shared/services/api';
import { adminGetDashboardOverview } from '../services/adminApi';

type AdminProfileTab = 'profile' | 'store_address' | 'operations' | 'security';

const ADMIN_NAV_ITEMS: { id: AdminProfileTab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: 'Admin Information', icon: Info },
  { id: 'store_address', label: 'Store Address & Cabang', icon: MapPin },
  { id: 'operations', label: 'Store Operations', icon: SlidersHorizontal },
  { id: 'security', label: 'Security & 2FA', icon: ShieldCheck },
];

export const AdminProfile: React.FC = () => {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    currentUser,
    profileForm,
    setProfileForm,
    phoneError,
    setPhoneError,
    gender,
    setGender,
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
    twoFactorEnabled,
    setTwoFactorEnabled,
    fullName,
    firstName,
    lastName,
    nameParts,
    setFirstName,
    setLastName,
    handleFirstNameChange,
    handleLastNameChange,
  } = useUserProfile();

  const [activeTab, setActiveTab] = useState<AdminProfileTab>('profile');

  // Store Operations state
  const [loadingOperations, setLoadingOperations] = useState(false);
  const [storeSummary, setStoreSummary] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    activeCustomers: 0,
  });

  // 2FA & Modals State
  const [is2FaModalOpen, setIs2FaModalOpen] = useState(false);
  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [qrData, setQrData] = useState<{ qrCodeUrl: string; manualKey: string } | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [loading2Fa, setLoading2Fa] = useState(false);
  const [error2Fa, setError2Fa] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');

  useEffect(() => {
    if (activeTab === 'operations') {
      let mounted = true;
      setLoadingOperations(true);
      adminGetDashboardOverview()
        .then((data) => {
          if (!mounted) return;
          setStoreSummary({
            totalProducts: data.stats.totalProducts,
            totalOrders: data.stats.totalOrders,
            totalRevenue: data.stats.totalRevenue,
            activeCustomers: data.stats.activeCustomers,
          });
        })
        .catch(() => {})
        .finally(() => {
          if (mounted) setLoadingOperations(false);
        });
      return () => {
        mounted = false;
      };
    }
  }, [activeTab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleAvatarUpload(file);
    e.target.value = '';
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
                  onClick={() => setIsLogoutConfirmOpen(true)}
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
              {/* TAB 1: ADMIN INFORMATION */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="pb-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
                        Admin Information
                      </h1>
                      <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-xl">
                        Kelola identitas administrator, kontak operasional toko, dan preferensi notifikasi kendali sistem NEXA.
                      </p>
                    </div>
                    <span className="text-xs font-bold text-gray-900 font-label">
                      Role: Super Admin
                    </span>
                  </div>

                  {profileSuccess && (
                    <div className="flex items-center gap-2 p-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-label font-bold">
                      <CheckCircle2 size={16} />
                      <span>Pengaturan akun admin berhasil disimpan!</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-6 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                      <div className="space-y-2">
                        <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
                          First name
                        </label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => handleFirstNameChange(e.target.value)}
                          placeholder="First name"
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
                          Last name
                        </label>
                        <input
                          type="text"
                          value={lastName}
                          onChange={(e) => handleLastNameChange(e.target.value)}
                          placeholder="Last name"
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none transition bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
                        Admin Email
                      </label>
                      <input
                        type="email"
                        disabled
                        value={displayEmail}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-400 bg-gray-50/70 outline-none cursor-not-allowed"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                      <div className="space-y-2">
                        <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
                          Phone / WhatsApp Operasional
                        </label>
                        <div
                          className={`flex items-center border rounded-xl overflow-hidden bg-white transition ${
                            phoneError
                              ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-1 focus-within:ring-rose-500'
                              : 'border-gray-200 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500'
                          }`}
                        >
                          <div className="flex items-center gap-2 px-3.5 py-3 border-r border-gray-100 bg-gray-50/50 text-xs font-semibold text-gray-700 shrink-0">
                            <span className="inline-block w-4 h-3 rounded-[2px] overflow-hidden border border-gray-200">
                              <span className="block h-1/2 bg-red-600" />
                              <span className="block h-1/2 bg-white" />
                            </span>
                            <span>(+62)</span>
                          </div>
                          <input
                            type="tel"
                            value={profileForm.phone}
                            onChange={(e) => {
                              setPhoneError('');
                              setProfileForm({ ...profileForm, phone: e.target.value });
                            }}
                            placeholder="812-3456-7890"
                            className="w-full px-3.5 py-3 text-xs sm:text-sm text-gray-800 bg-white outline-none"
                          />
                        </div>
                        {phoneError && (
                          <p className="text-[11px] font-medium text-rose-500 pt-0.5">{phoneError}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs sm:text-[13px] font-bold font-label text-gray-700">
                          Gender
                        </label>
                        <div className="grid grid-cols-2 gap-3 h-[46px]">
                          <button
                            type="button"
                            onClick={() => setGender('male')}
                            className={`px-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                              gender === 'male'
                                ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span>Male</span>
                            {gender === 'male' && <Check size={14} className="text-white" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setGender('female')}
                            className={`px-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                              gender === 'female'
                                ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span>Female</span>
                            {gender === 'female' && <Check size={14} className="text-white" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Pengaturan Notifikasi Operasional Admin */}
                    <div className="pt-5 border-t border-gray-100 space-y-3">
                      <div className="flex items-center gap-2">
                        <Bell size={15} className="text-sky-600" />
                        <h3 className="text-xs font-extrabold font-headline text-gray-900">
                          Notifikasi Operasional Admin
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
                          <div>
                            <p className="text-xs font-bold text-gray-800">Alert Pesanan Baru</p>
                            <p className="text-[10px] text-gray-400">Pemberitahuan setiap checkout masuk</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={notificationPrefs.orderEmail}
                            onChange={(e) =>
                              setNotificationPrefs((p) => ({ ...p, orderEmail: e.target.checked }))
                            }
                            className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
                          />
                        </label>

                        <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
                          <div>
                            <p className="text-xs font-bold text-gray-800">Alert Pembayaran Masuk</p>
                            <p className="text-[10px] text-gray-400">Saat status order berubah Paid</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={notificationPrefs.orderWhatsapp}
                            onChange={(e) =>
                              setNotificationPrefs((p) => ({ ...p, orderWhatsapp: e.target.checked }))
                            }
                            className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
                          />
                        </label>

                        <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
                          <div>
                            <p className="text-xs font-bold text-gray-800">Peringatan Stok Menipis</p>
                            <p className="text-[10px] text-gray-400">Saat stok varian produk tersisa ≤ 5</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={notificationPrefs.promoEmail}
                            onChange={(e) =>
                              setNotificationPrefs((p) => ({ ...p, promoEmail: e.target.checked }))
                            }
                            className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
                          />
                        </label>

                        <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50/70 cursor-pointer transition">
                          <div>
                            <p className="text-xs font-bold text-gray-800">Peringatan Keamanan Vault</p>
                            <p className="text-[10px] text-gray-400">Alert saat HTTP 401/403 terdeteksi</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={notificationPrefs.promoWhatsapp}
                            onChange={(e) =>
                              setNotificationPrefs((p) => ({ ...p, promoWhatsapp: e.target.checked }))
                            }
                            className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="px-7 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-label font-bold rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50 flex items-center gap-2"
                      >
                        {profileSaving && <Loader2 size={14} className="animate-spin" />}
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneError('');
                          setFirstName(nameParts[0] || '');
                          setLastName(nameParts.slice(1).join(' ') || '');
                        }}
                        className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-label font-bold rounded-xl transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB: STORE ADDRESS & MULTI-CABANG */}
              {activeTab === 'store_address' && (
                <StoreBranchesTab
                  defaultContactName={currentUser?.name || ''}
                  defaultContactPhone={currentUser?.phone || ''}
                />
              )}

              {/* TAB 2: STORE OPERATIONS & SHORTCUTS */}
              {activeTab === 'operations' && (
                <div className="space-y-6">
                  <div className="pb-6 border-b border-gray-100">
                    <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
                      Store Operations
                    </h1>
                    <p className="text-xs text-gray-400 mt-1">
                      Ringkasan kendali toko real-time dan akses cepat ke modul manajemen admin.
                    </p>
                  </div>

                  {loadingOperations ? (
                    <div className="py-10 flex items-center justify-center text-gray-400 text-xs gap-2">
                      <Loader2 size={16} className="animate-spin text-sky-500" />
                      <span>Memuat status operasional toko...</span>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
                          <p className="text-[11px] text-gray-400 font-bold">Total Revenue</p>
                          <p className="text-base font-black text-gray-900 mt-1">
                            Rp {storeSummary.totalRevenue.toLocaleString('id-ID')}
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
                          <p className="text-[11px] text-gray-400 font-bold">Total Orders</p>
                          <p className="text-base font-black text-gray-900 mt-1">
                            {storeSummary.totalOrders}
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
                          <p className="text-[11px] text-gray-400 font-bold">Total Produk</p>
                          <p className="text-base font-black text-gray-900 mt-1">
                            {storeSummary.totalProducts}
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
                          <p className="text-[11px] text-gray-400 font-bold">Pelanggan Aktif</p>
                          <p className="text-base font-black text-gray-900 mt-1">
                            {storeSummary.activeCustomers}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <h3 className="text-xs font-extrabold text-gray-900 font-headline uppercase tracking-wider">
                          Akses Cepat Modul Admin
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            {
                              label: 'Dashboard Overview',
                              desc: 'Pantau KPI, grafik penjualan, dan statistik real-time',
                              path: '/admin/dashboard',
                              icon: LayoutDashboard,
                            },
                            {
                              label: 'Manage Produk',
                              desc: 'Kelola katalog produk, harga, foto, dan stok varian',
                              path: '/admin/products',
                              icon: Box,
                            },
                            {
                              label: 'Manage Pesanan',
                              desc: 'Verifikasi status order dan perbarui nomor resi',
                              path: '/admin/orders',
                              icon: ShoppingBasket,
                            },
                            {
                              label: 'Manage Discount',
                              desc: 'Atur kampanye voucher dan kuota promo toko',
                              path: '/admin/discount',
                              icon: Tag,
                            },
                          ].map((shortcut) => {
                            const SIcon = shortcut.icon;
                            return (
                              <button
                                key={shortcut.path}
                                type="button"
                                onClick={() => navigate(shortcut.path)}
                                className="p-4 rounded-2xl border border-gray-200/80 bg-white hover:border-sky-300 hover:bg-sky-50/40 transition flex items-start justify-between gap-3 text-left cursor-pointer"
                              >
                                <div className="flex items-start gap-3">
                                  <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                                    <SIcon size={18} />
                                  </div>
                                  <div>
                                    <p className="text-xs font-extrabold text-gray-900">{shortcut.label}</p>
                                    <p className="text-[11px] text-gray-400 mt-0.5">{shortcut.desc}</p>
                                  </div>
                                </div>
                                <ExternalLink size={14} className="text-gray-400 shrink-0 mt-1" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 4: SECURITY & 2FA */}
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
            </div>
          </div>
        </div>
      </div>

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
    </div>
  );
};

export default AdminProfile;
