import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';

export const useLoginForm = () => {
  const { loginUser, verify2FALogin, request2FAEmail, verify2FAEmail, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 2FA state
  const [mfaData, setMfaData] = useState<{ tempToken: string; email: string } | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpMode, setOtpMode] = useState<'totp' | 'email'>('totp');
  const [emailSent, setEmailSent] = useState(false);
  const [verifyingMfa, setVerifyingMfa] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onChange',
  });

  const from = (location.state as any)?.from?.pathname || null;

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setErrorMessage('');
      const user = await loginWithGoogle(credentialResponse.access_token || credentialResponse.credential);
      const destination = user?.role === 'admin' ? '/admin/dashboard' : (from ?? '/');
      navigate(destination, { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Google sign-in gagal');
    }
  };

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => setErrorMessage('Google Login dibatalkan atau gagal.'),
  });

  const onSubmit = async (data: any) => {
    setErrorMessage('');

    try {
      const res: any = await loginUser(data.email, data.password);
      if (res?.mfaRequired) {
        setMfaData({ tempToken: res.tempToken, email: data.email });
        return;
      }
      const destination = res?.role === 'admin' ? '/admin/dashboard' : (from ?? '/');
      navigate(destination, { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message);
      setValue('password', '');
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaData || !otpCode.trim()) return;
    setErrorMessage('');
    setVerifyingMfa(true);

    try {
      let user: any;
      if (otpMode === 'totp') {
        user = await verify2FALogin(mfaData.tempToken, otpCode.trim());
      } else {
        user = await verify2FAEmail(mfaData.tempToken, otpCode.trim());
      }
      const destination = user?.role === 'admin' ? '/admin/dashboard' : (from ?? '/');
      navigate(destination, { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Verifikasi 2FA gagal');
    } finally {
      setVerifyingMfa(false);
    }
  };

  const handleSendEmailOtp = async () => {
    if (!mfaData) return;
    try {
      setErrorMessage('');
      await request2FAEmail(mfaData.tempToken);
      setEmailSent(true);
      setOtpMode('email');
      setOtpCode('');
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal mengirim OTP ke email');
    }
  };

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    isSubmitting,
    showPassword,
    setShowPassword,
    rememberMe,
    setRememberMe,
    errorMessage,
    mfaData,
    setMfaData,
    otpCode,
    setOtpCode,
    otpMode,
    setOtpMode,
    emailSent,
    verifyingMfa,
    handleMfaSubmit,
    handleSendEmailOtp,
    triggerGoogleLogin,
  };
};
