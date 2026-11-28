import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { api } from '../../../shared/services/api';
import {
  changePassword,
  getActiveSessions,
  logoutAllSessionsApi,
  exportUserDataApi,
  deleteUserAccountApi,
} from '../services/userApi';

export const useSecurityPage = () => {
  const { currentUser, logout } = useAuth();
  const toast = useToast();

  // Password State
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Sessions State
  const [sessionsInfo, setSessionsInfo] = useState<{
    activeCount: number;
    httpOnlyCookieActive: boolean;
    sessions: Array<{ id: number; created_at: string; expires_at: string }>;
  }>({ activeCount: 1, httpOnlyCookieActive: true, sessions: [] });
  const [loggingOutAll, setLoggingOutAll] = useState(false);
  const [exportingData, setExportingData] = useState(false);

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

  // Delete Account State
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');

  const loadSessions = useCallback(() => {
    getActiveSessions()
      .then((data) => {
        if (data) setSessionsInfo(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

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
      window.location.href = '/login';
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

  const handleConfirmDeleteAccount = async (payload: {
    currentPassword?: string;
    confirmText?: string;
  }) => {
    try {
      setDeletingAccount(true);
      setDeleteAccountError('');
      await deleteUserAccountApi(payload);
      await logout();
      toast.success('Akun dan data pribadi Anda telah dihapus.');
      window.location.href = '/';
    } catch (err: any) {
      setDeleteAccountError(err.response?.data?.message || 'Gagal menghapus akun');
    } finally {
      setDeletingAccount(false);
    }
  };

  return {
    currentUser,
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
    twoFactorEnabled,
    is2FaModalOpen,
    setIs2FaModalOpen,
    isDisableModalOpen,
    setIsDisableModalOpen,
    qrData,
    verificationCode,
    setVerificationCode,
    disableCode,
    setDisableCode,
    loading2Fa,
    error2Fa,
    copiedKey,
    handleStart2FaSetup,
    handleConfirm2FaVerify,
    handleConfirm2FaDisable,
    copyManualKey,
    isDeleteAccountOpen,
    setIsDeleteAccountOpen,
    deletingAccount,
    deleteAccountError,
    handleConfirmDeleteAccount,
  };
};

export default useSecurityPage;
