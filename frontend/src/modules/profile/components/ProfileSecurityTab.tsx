import React from 'react';
import { ShieldCheck, CheckCircle2, KeyRound, Loader2, QrCode } from 'lucide-react';
import { ProfileSecurityTabProps } from '../../../types';

export const ProfileSecurityTab: React.FC<ProfileSecurityTabProps> = ({
  passwordForm,
  passwordSaving,
  passwordSuccess,
  twoFactorEnabled,
  loading2Fa,
  onPasswordFormChange,
  onChangePassword,
  onStart2FaSetup,
  onOpenDisable2Fa,
}) => {
  return (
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
      <form onSubmit={onChangePassword} className="space-y-4 max-w-md">
        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
            Current Password
          </label>
          <input
            type="password"
            required
            value={passwordForm.oldPassword}
            onChange={(e) => onPasswordFormChange('oldPassword', e.target.value)}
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
            onChange={(e) => onPasswordFormChange('newPassword', e.target.value)}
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
              onClick={onOpenDisable2Fa}
              className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-label font-bold transition cursor-pointer"
            >
              Disable 2FA
            </button>
          ) : (
            <button
              type="button"
              onClick={onStart2FaSetup}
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
  );
};
