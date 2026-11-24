import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, UserPlus, Eye, EyeOff } from 'lucide-react';
import { Button, Input } from '../../../shared';
import { RegisterFormViewProps } from '../../../types';

export const RegisterFormView: React.FC<RegisterFormViewProps> = ({
  register,
  handleSubmit,
  errors,
  isSubmitting,
  showPassword,
  errorMessage,
  onToggleShowPassword,
}) => {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-black font-headline text-gray-900 tracking-tight uppercase">
          CREATE ACCOUNT
        </h1>
        <p className="text-sm text-gray-500 font-body mt-2">
          Start your streetwear style journey with NEXA.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="NAMA LENGKAP"
          type="text"
          autoComplete="name"
          placeholder="John Doe"
          error={errors.name?.message as string}
          {...register('name', {
            required: 'Nama lengkap wajib diisi',
            minLength: { value: 2, message: 'Nama minimal 2 karakter' },
          })}
        />

        <Input
          label="EMAIL"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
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
          autoComplete="new-password"
          placeholder="Minimal 6 karakter"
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
            minLength: { value: 6, message: 'Password minimal 6 karakter' },
          })}
        />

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
          loadingText="Mendaftarkan..."
          icon={UserPlus}
          className="mt-2"
        >
          Create Account
        </Button>
      </form>

      <p className="text-center text-xs text-gray-500 font-body mt-8">
        Sudah memiliki akun?{' '}
        <Link to="/login" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default RegisterFormView;
