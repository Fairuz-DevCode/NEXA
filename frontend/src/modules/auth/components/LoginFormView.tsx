import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, LogIn, Eye, EyeOff } from 'lucide-react';
import { Button, Input } from '../../../shared';
import { LoginFormViewProps } from '../../../types';

export const LoginFormView: React.FC<LoginFormViewProps> = ({
  register,
  handleSubmit,
  errors,
  isSubmitting,
  showPassword,
  rememberMe,
  errorMessage,
  onToggleShowPassword,
  onRememberMeChange,
  onForgotPassword,
  onGoogleLogin,
}) => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-black font-headline text-gray-900 tracking-tight uppercase">
          WELCOME BACK !
        </h1>
        <p className="text-sm text-gray-500 font-body mt-2">
          Welcome back! Please enter your details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="EMAIL"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message as string}
          {...register('email', {
            required: 'Email wajib diisi',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Format email tidak valid',
            },
          })}
        />

        <Input
          label="PASSWORD"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message as string}
          rightElement={
            <button
              type="button"
              onClick={onToggleShowPassword}
              className="text-gray-400 hover:text-gray-600 cursor-pointer p-1"
              tabIndex={-1}
              title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...register('password', {
            required: 'Password wajib diisi',
          })}
        />

        <div className="flex items-center justify-between text-xs font-body pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none text-gray-600 hover:text-gray-900">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => onRememberMeChange(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
            />
            <span>Remember me</span>
          </label>
          <button
            type="button"
            onClick={onForgotPassword}
            className="font-semibold text-gray-600 hover:text-blue-600 hover:underline cursor-pointer"
          >
            Forgot password
          </button>
        </div>

        {errorMessage && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-body bg-red-50 text-red-700 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        <Button
          type="submit"
          variant="blue"
          size="xl"
          fullWidth
          isLoading={isSubmitting}
          loadingText="Signing in..."
          icon={LogIn}
          className="mt-2"
        >
          Sign in
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          fullWidth
          onClick={onGoogleLogin}
          className="mt-3 bg-white text-gray-700"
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
        </Button>
      </form>

      <p className="text-center text-xs text-gray-500 font-body mt-8">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
          Sign up for free
        </Link>
      </p>
    </div>
  );
};

export default LoginFormView;
