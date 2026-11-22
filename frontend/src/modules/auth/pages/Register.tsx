import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Footprints, AlertCircle, UserPlus, Eye, EyeOff, Loader2 } from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import lifestyleImg from '../../../assets/img/feature-lifestyle.webp';

export const Register: React.FC = () => {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: { name: '', email: '', password: '' },
    mode: 'onChange'
  });

  const from = (location.state as any)?.from?.pathname || null;

  const onSubmit = async (data: any) => {
    setErrorMessage('');

    try {
      const user = await registerUser(data.name, data.email, data.password);
      const destination = user?.role === 'admin' ? '/admin/dashboard' : (from ?? '/');
      navigate(destination, { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Registrasi gagal');
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-white font-body flex items-center py-6 sm:py-8 lg:py-10">
      <div className="w-full mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-16 items-center">

          {/* ── LEFT VISUAL BANNER (Lurus Sempurna dengan Logo Navbar) ── */}
          <div className="relative hidden lg:flex w-full min-h-[580px] lg:min-h-[620px] rounded-3xl overflow-hidden flex-col justify-between p-10 lg:p-12 xl:p-14 shadow-xl">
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
                JOIN THE <br />
                NEXA DROP <br />
                COMMUNITY!
              </h2>
              <p className="text-sm text-gray-200 font-body leading-relaxed max-w-md">
                Daftar sekarang untuk mendapatkan akses prioritas rilisan sneaker terbatas, diskon eksklusif member, dan poin reward belanja.
              </p>
              <p className="text-xs font-bold text-blue-300 tracking-wider uppercase pt-2">
                Start your journey today.
              </p>
            </div>
          </div>

          {/* ── RIGHT FORM PANEL (Lurus Sempurna dengan Kanan Navbar) ── */}
          <div className="flex flex-col justify-center items-center lg:items-end w-full">
            <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-black font-headline text-gray-900 tracking-tight uppercase">
              CREATE ACCOUNT
            </h1>
            <p className="text-sm text-gray-500 font-body mt-2">
              Start your streetwear style journey with NEXA.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name Field */}
            <div>
              <label className="block text-xs font-bold text-gray-700 font-label mb-2 uppercase tracking-wider">
                Nama Lengkap
              </label>
              <input
                {...register('name', {
                  required: 'Nama lengkap wajib diisi',
                  minLength: { value: 2, message: 'Nama minimal 2 karakter' }
                })}
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                className={`w-full px-4 py-3.5 rounded-xl border text-sm text-gray-900 bg-white placeholder-gray-400 outline-none transition-all font-body [&:-webkit-autofill]:shadow-[inset_0_0_0px_1000px_white] [&:-webkit-autofill]:[-webkit-text-fill-color:#111827] ${
                  errors.name
                    ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20'
                }`}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1.5 font-body">{errors.name.message as string}</p>
              )}
            </div>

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
                placeholder="name@example.com"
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
                    required: 'Password wajib diisi',
                    minLength: { value: 6, message: 'Password minimal 6 karakter' }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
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

            {/* Error Banner */}
            {errorMessage && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-body bg-red-50 text-red-700 border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold font-headline rounded-xl text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/35 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mendaftarkan...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Link */}
          <p className="text-center text-xs text-gray-500 font-body mt-8">
            Sudah memiliki akun?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

    </div>
  </div>
</div>
  );
};

export default Register;
