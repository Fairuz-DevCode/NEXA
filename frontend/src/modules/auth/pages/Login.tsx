import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Footprints, AlertCircle, LogIn, ShieldCheck, Mail, ArrowLeft, Loader2, Eye, EyeOff } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';

import { useAuth } from '../context/AuthContext';
import lifestyleImg from '../../../assets/img/feature-lifestyle.webp';

export const Login: React.FC = () => {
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
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      email: '',
      password: ''
    },
    mode: 'onChange'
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
      setValue("password", "");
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

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-white font-body flex items-center py-6 sm:py-8 lg:py-10">
      <div className="w-full mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-16 items-center">

          {/* ── LEFT VISUAL BANNER (Lurus Sempurna dengan Logo Navbar) ── */}
          <div className="relative hidden lg:flex w-full min-h-300 lg:min-h-155  rounded-3xl overflow-hidden flex-col justify-between p-10 lg:p-12 xl:p-14 shadow-xl">
            {/* Background Image */}
            <img
              src={lifestyleImg}
              alt="NEXA Streetwear Lifestyle"
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-linear-to-t from-gray-950/95 via-gray-950/50 to-black/35" />

            {/* Top Logo */}
            <div className="relative z-10 flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/30">
                <Footprints className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-xl text-white tracking-wider font-headline leading-none">
                  NEXA<span className="text-blue-400">.</span>
                </span>
                <span className="text-[10px] font-bold tracking-widest text-gray-300 uppercase font-label">
                  Streetwear
                </span>
              </div>
            </div>

            {/* Bottom Headline & Kicker */}
            <div className="relative z-10 text-white space-y-4 max-w-lg">
              <h2 className="text-3xl sm:text-4xl xl:text-5xl font-black font-headline tracking-tight leading-tight uppercase">
                YOUR NEXT <br />
                STREETWEAR <br />
                AWAITS!
              </h2>
              <p className="text-sm text-gray-200 font-body leading-relaxed max-w-md">
                Masuk untuk mengakses koleksi sneaker eksklusif, promo member spesial, dan status pesanan kamu secara real-time.
              </p>
              <p className="text-xs font-bold text-blue-300 tracking-wider uppercase pt-2">
                Your journey starts here.
              </p>
            </div>
          </div>

          {/* ── RIGHT FORM PANEL (Lurus Sempurna dengan Kanan Navbar) ── */}
          <div className="flex flex-col justify-center items-center lg:items-end w-full">
            <div className="w-full max-w-md">
          {mfaData ? (
            /* ── TAMPILAN SCREEN 2FA ── */
            <div>
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 shadow-xs">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-black font-headline text-gray-900 tracking-tight">
                  Verifikasi 2FA
                </h2>
                <p className="text-xs text-gray-500 font-body mt-1.5 max-w-xs mx-auto">
                  {otpMode === 'totp'
                    ? 'Buka aplikasi Google Authenticator dan masukkan 6 digit kode yang tampil.'
                    : `Kode verifikasi telah dikirim ke email ${mfaData.email}.`}
                </p>
              </div>

              <form onSubmit={handleMfaSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold font-label text-gray-700 mb-2 uppercase tracking-wider">
                    {otpMode === 'totp' ? 'Kode Otentikator 6-Digit' : 'Kode Verifikasi Email'}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    autoFocus
                    required
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center tracking-widest text-3xl font-bold font-mono py-4 px-4 bg-gray-50 text-gray-900 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
                  />
                </div>

                {errorMessage && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-body bg-red-50 text-red-700 border border-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={verifyingMfa || otpCode.length < 6}
                  className="w-full flex items-center justify-center gap-2 py-4 px-4 bg-blue-600 hover:bg-blue-700 text-white font-headline font-bold rounded-xl text-sm shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {verifyingMfa ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  <span>Verifikasi & Masuk</span>
                </button>

                <div className="pt-4 border-t border-gray-100 flex flex-col gap-2.5 text-center text-xs">
                  {otpMode === 'totp' ? (
                    <button
                      type="button"
                      onClick={handleSendEmailOtp}
                      className="text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Kirim kode cadangan ke Email
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setOtpMode('totp'); setOtpCode(''); setErrorMessage(''); }}
                      className="text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:underline"
                    >
                      Gunakan Google Authenticator
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => { setMfaData(null); setOtpCode(''); setErrorMessage(''); }}
                    className="text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1 mt-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Form Login
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* ── TAMPILAN FORM LOGIN BIASA (Sesuai Referensi) ── */
            <div>
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl sm:text-4xl font-black font-headline text-gray-900 tracking-tight uppercase">
                  WELCOME BACK !
                </h1>
                <p className="text-sm text-gray-500 font-body mt-2">
                  Welcome back! Please enter your details.
                </p>
              </div>

              {/* Form Input */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Email Field */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 font-label mb-2 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    {...register('email', {
                      required: 'Email wajib diisi',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Format email tidak valid'
                      }
                    })}
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    className={`w-full px-4 py-3.5 rounded-xl border text-sm text-gray-900 bg-white placeholder-gray-400 outline-none transition-all font-body [&:-webkit-autofill]:shadow-[inset_0_0_0px_1000px_white] [&:-webkit-autofill]:[-webkit-text-fill-color:#111827] ${
                      errors.email
                        ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                        : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1.5 font-body">{errors.email.message as string}</p>
                  )}
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 font-label mb-2 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      {...register('password', {
                        required: 'Password wajib diisi'
                      })}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      className={`w-full px-4 py-3.5 pr-11 rounded-xl border text-sm text-gray-900 bg-white placeholder-gray-400 outline-none transition-all font-body [&:-webkit-autofill]:shadow-[inset_0_0_0px_1000px_white] [&:-webkit-autofill]:[-webkit-text-fill-color:#111827] ${
                        errors.password
                          ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                          : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-1"
                      tabIndex={-1}
                      title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1.5 font-body">{errors.password.message as string}</p>
                  )}
                </div>

                {/* Remember Me & Forgot Password Row */}
                <div className="flex items-center justify-between text-xs font-body pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-gray-600 hover:text-gray-900">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setErrorMessage('Fitur reset password dapat diakses melalui admin support.')}
                    className="font-semibold text-gray-600 hover:text-blue-600 hover:underline cursor-pointer"
                  >
                    Forgot password
                  </button>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-body bg-red-50 text-red-700 border border-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Sign In Primary Button (Warna Blue-600 NEXA Shop) */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold font-headline rounded-xl text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/35 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Sign in</span>
                    </>
                  )}
                </button>

                {/* Google Sign In Button */}
                <button
                  type="button"
                  onClick={() => triggerGoogleLogin()}
                  className="w-full flex items-center justify-center gap-3 py-3.5 px-4 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold font-label text-xs shadow-2xs hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Sign in with Google</span>
                </button>
              </form>

              {/* Footer Link */}
              <p className="text-center text-xs text-gray-500 font-body mt-8">
                Don't have an account?{' '}
                <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
                  Sign up
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  </div>
</div>
  );
};

export default Login;
