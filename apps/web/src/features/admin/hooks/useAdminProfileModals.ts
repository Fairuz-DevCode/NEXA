import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/systems/session';
import { useToast } from '@/systems/ui/Toast';
import { useSecurityPage } from '@/features/user';
import { api } from '@/lib/api';

export const useAdminProfileModals = () => {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { handleDeleteAccount, setTwoFactorEnabled } = useSecurityPage();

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
      setQrData(res.data?.payload ?? res.data?.data ?? res.data);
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

  return {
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
    isLogoutConfirmOpen,
    setIsLogoutConfirmOpen,
    loggingOut,
    isDeleteAccountOpen,
    setIsDeleteAccountOpen,
    deletingAccount,
    deleteAccountError,
    handleConfirmLogout,
    handleConfirmDeleteAccount,
    handleStart2FaSetup,
    handleConfirm2FaVerify,
    handleConfirm2FaDisable,
    copyManualKey,
  };
};
