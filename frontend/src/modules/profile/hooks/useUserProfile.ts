import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { Address, AddressFormData, NotificationPreferences } from '../../../types';
import {
  getUserProfile,
  updateUserProfile,
  uploadUserAvatar,
  changePassword,
  getAddresses,
  createAddress,
  updateAddress,
  setDefaultAddressApi,
  deleteAddress,
  getOrderHistory,
  getActiveSessions,
  logoutAllSessionsApi,
  getUserVouchersApi,
  exportUserDataApi,
  deleteUserAccountApi,
} from '../services/profileApi';
import {
  isValidIndonesianPhone,
  normalizeIndonesianPhone,
  stripIndonesianPhonePrefix,
} from '../utils/profileValidation';
import { ProfileTabType } from '../constants';

const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  orderEmail: true,
  orderWhatsapp: true,
  promoEmail: true,
  promoWhatsapp: false,
};

const EMPTY_ADDRESS_FORM: AddressFormData = {
  label: '',
  recipient_name: '',
  phone: '',
  street_address: '',
  district: '',
  city: '',
  province: '',
  country: 'Indonesia',
  postal_code: '',
  courier_notes: '',
  is_default: false,
  latitude: null,
  longitude: null,
};

export const useUserProfile = () => {
  const { currentUser, syncUser, logout } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const tabParam = searchParams.get('tab');
  const fromParam = searchParams.get('from');

  const [activeTab, setActiveTab] = useState<ProfileTabType>(() => {
    if (tabParam === 'orders') return 'orders';
    if (tabParam === 'wishlist') return 'wishlist';
    if (tabParam === 'address') return 'address';
    if (tabParam === 'security') return 'security';
    if (tabParam === 'vouchers') return 'vouchers';
    if (tabParam === 'feedback') return 'feedback';
    return 'profile';
  });

  const [defaultAddressId, setDefaultAddressId] = useState<string | number | null>(() => {
    return localStorage.getItem('nexa_default_address_id');
  });

  // Profile State
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || currentUser?.username || '',
    phone: stripIndonesianPhonePrefix(currentUser?.phone || ''),
  });
  const [phoneError, setPhoneError] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>(
    (currentUser?.gender as 'male' | 'female') || 'male'
  );
  const [birthDate, setBirthDate] = useState(currentUser?.birth_date || '1998-05-14');
  const [preferredShoeSize, setPreferredShoeSize] = useState(currentUser?.preferred_shoe_size || '');
  const [preferredClothingSize, setPreferredClothingSize] = useState(
    currentUser?.preferred_clothing_size || ''
  );
  const [preferredStyle, setPreferredStyle] = useState(currentUser?.preferred_style || '');
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(
    currentUser?.notification_prefs || DEFAULT_NOTIFICATION_PREFS
  );
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Password & Security State
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [sessionsInfo, setSessionsInfo] = useState<{
    activeCount: number;
    httpOnlyCookieActive: boolean;
    sessions: Array<{ id: number; created_at: string; expires_at: string }>;
  }>({ activeCount: 1, httpOnlyCookieActive: true, sessions: [] });
  const [loggingOutAll, setLoggingOutAll] = useState(false);
  const [exportingData, setExportingData] = useState(false);

  // Active Orders Count for Sidebar Badge
  const [activeOrdersCount, setActiveOrdersCount] = useState(0);

  // Vouchers State
  const [vouchersData, setVouchersData] = useState<any>(null);
  const [loadingVouchers, setLoadingVouchers] = useState(false);

  // Address State
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | number | null>(null);
  const [newAddr, setNewAddr] = useState<AddressFormData>(EMPTY_ADDRESS_FORM);

  const syncFormFromUser = useCallback((u: any) => {
    if (!u) return;
    setProfileForm({
      name: u.name || u.username || '',
      phone: stripIndonesianPhonePrefix(u.phone || ''),
    });
    if (u.gender === 'male' || u.gender === 'female') {
      setGender(u.gender);
    }
    if (u.birth_date) setBirthDate(u.birth_date);
    setPreferredShoeSize(u.preferred_shoe_size || '');
    setPreferredClothingSize(u.preferred_clothing_size || '');
    setPreferredStyle(u.preferred_style || '');
    if (u.notification_prefs) {
      setNotificationPrefs({ ...DEFAULT_NOTIFICATION_PREFS, ...u.notification_prefs });
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      syncFormFromUser(currentUser);
    }
  }, [currentUser, syncFormFromUser]);

  // Fetch full profile & active orders count on mount
  useEffect(() => {
    let mounted = true;
    getUserProfile()
      .then((freshUser) => {
        if (mounted && freshUser) {
          syncUser(freshUser);
          syncFormFromUser(freshUser);
        }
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
  }, [currentUser?.role, syncUser, syncFormFromUser]);

  const loadAddresses = useCallback(() => {
    setLoadingAddresses(true);
    getAddresses()
      .then((data) => {
        const list = data || [];
        setAddresses(list);
        const dbDefault = list.find((a) => a.is_default);
        if (dbDefault?.id) {
          localStorage.setItem('nexa_default_address_id', String(dbDefault.id));
          setDefaultAddressId(dbDefault.id);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingAddresses(false));
  }, []);

  const loadSessions = useCallback(() => {
    getActiveSessions()
      .then((data) => {
        if (data) setSessionsInfo(data);
      })
      .catch(() => {});
  }, []);

  const loadVouchers = useCallback(() => {
    setLoadingVouchers(true);
    getUserVouchersApi()
      .then((data) => setVouchersData(data))
      .catch(() => {})
      .finally(() => setLoadingVouchers(false));
  }, []);

  // Preload vouchers on mount so data is always instantly available
  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  useEffect(() => {
    if (activeTab === 'address') {
      loadAddresses();
    } else if (activeTab === 'security') {
      loadSessions();
    } else if (activeTab === 'vouchers') {
      loadVouchers();
    }
  }, [activeTab, loadAddresses, loadSessions, loadVouchers]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');

    let normalizedPhone: string | undefined;
    if (profileForm.phone.trim()) {
      if (!isValidIndonesianPhone(profileForm.phone)) {
        setPhoneError('Format nomor HP tidak valid (contoh: 81234567890 atau 081234567890)');
        toast.error('Periksa kembali format nomor HP Anda');
        return;
      }
      normalizedPhone = normalizeIndonesianPhone(profileForm.phone);
    }

    try {
      setProfileSaving(true);
      const updatedUser = await updateUserProfile({
        name: profileForm.name.trim(),
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        gender,
        birth_date: birthDate,
        preferred_shoe_size: preferredShoeSize || null,
        preferred_clothing_size: preferredClothingSize || null,
        preferred_style: preferredStyle || null,
        notification_prefs: notificationPrefs,
      });
      syncUser({ ...currentUser, ...updatedUser });
      setProfileSuccess(true);
      toast.success('Profil dan preferensi berhasil disimpan!');
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Gagal memperbarui profil';
      toast.error(msg);
    } finally {
      setProfileSaving(false);
    }
  };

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

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setPasswordSaving(true);
      await changePassword({
        currentPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordSuccess(true);
      setPasswordForm({ oldPassword: '', newPassword: '' });
      toast.success('Kata sandi berhasil diperbarui!');
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      const detailMsg = errors ? Object.values(errors).flat().join(', ') : '';
      toast.error(detailMsg || err.response?.data?.message || 'Gagal mengubah password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleLogoutAllSessions = async () => {
    try {
      setLoggingOutAll(true);
      await logoutAllSessionsApi();
      await logout();
      toast.success('Semua sesi perangkat berhasil dikeluarkan. Silakan login kembali.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengeluarkan semua sesi');
    } finally {
      setLoggingOutAll(false);
    }
  };

  const handleExportData = async () => {
    try {
      setExportingData(true);
      const data = await exportUserDataApi();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nexa-data-pribadi-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Data pribadi berhasil diunduh!');
    } catch {
      toast.error('Gagal mengekspor data pribadi');
    } finally {
      setExportingData(false);
    }
  };

  const handleDeleteAccount = async (payload: { currentPassword?: string; confirmText?: string }) => {
    await deleteUserAccountApi(payload);
    await logout();
    toast.success('Akun dan data pribadi Anda telah dihapus.');
    navigate('/');
  };

  const handleSetDefaultAddress = async (id: number | string) => {
    try {
      await setDefaultAddressApi(id);
      localStorage.setItem('nexa_default_address_id', String(id));
      setDefaultAddressId(id);
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, is_default: String(a.id) === String(id) }))
      );
      toast.success('Alamat utama berhasil diperbarui');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengatur alamat utama');
    }
  };

  const handleSelectForCheckout = (id: number | string) => {
    localStorage.setItem('nexa_default_address_id', String(id));
    setDefaultAddressId(id);
    navigate('/checkout');
  };

  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setNewAddr({
      ...EMPTY_ADDRESS_FORM,
      recipient_name: currentUser?.name || '',
      phone: currentUser?.phone ? normalizeIndonesianPhone(currentUser.phone) : '',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditAddress = (addr: Address) => {
    setEditingAddressId(addr.id ?? null);
    setNewAddr({
      label: addr.label || '',
      recipient_name: addr.recipient_name || currentUser?.name || '',
      phone: addr.phone || '',
      street_address: addr.street_address || '',
      district: addr.district || '',
      city: addr.city || '',
      province: addr.province || '',
      country: addr.country || 'Indonesia',
      postal_code: addr.postal_code || '',
      courier_notes: addr.courier_notes || '',
      is_default: Boolean(addr.is_default || String(addr.id) === String(defaultAddressId)),
      latitude: addr.latitude ?? null,
      longitude: addr.longitude ?? null,
    });
    setIsAddModalOpen(true);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newAddr,
        phone: normalizeIndonesianPhone(newAddr.phone),
      };

      if (editingAddressId) {
        const updated = await updateAddress(editingAddressId, payload);
        if (updated?.is_default && updated.id) {
          localStorage.setItem('nexa_default_address_id', String(updated.id));
          setDefaultAddressId(updated.id);
        }
        toast.success('Alamat berhasil diperbarui');
      } else {
        const created = await createAddress(payload);
        if (created?.id && (created.is_default || !defaultAddressId)) {
          localStorage.setItem('nexa_default_address_id', String(created.id));
          setDefaultAddressId(created.id);
        }
        toast.success('Alamat baru berhasil ditambahkan');
      }

      setIsAddModalOpen(false);
      setEditingAddressId(null);
      setNewAddr(EMPTY_ADDRESS_FORM);
      loadAddresses();
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      const detail = errors ? Object.values(errors).flat().join(', ') : '';
      toast.error(detail || err.response?.data?.message || 'Gagal menyimpan alamat');
    }
  };

  const [deletingAddressId, setDeletingAddressId] = useState<number | string | null>(null);
  const [isDeletingAddress, setIsDeletingAddress] = useState(false);

  const handleDeleteAddress = (id: number | string) => {
    setDeletingAddressId(id);
  };

  const closeDeleteAddressModal = () => {
    if (isDeletingAddress) return;
    setDeletingAddressId(null);
  };

  const executeDeleteAddress = async () => {
    if (!deletingAddressId) return;
    try {
      setIsDeletingAddress(true);
      await deleteAddress(deletingAddressId);
      if (String(defaultAddressId) === String(deletingAddressId)) {
        localStorage.removeItem('nexa_default_address_id');
        setDefaultAddressId(null);
      }
      loadAddresses();
      toast.success('Alamat berhasil dihapus');
      setDeletingAddressId(null);
    } catch (err: any) {
      toast.error('Gagal menghapus alamat: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsDeletingAddress(false);
    }
  };

  return {
    currentUser,
    activeTab,
    setActiveTab,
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
    handleSelectForCheckout,
    fromCheckout: fromParam === 'checkout',
    navigate,
  };
};
