import React from 'react';
import { KeyRound, Loader2, QrCode, MonitorSmartphone, LogOut, Download, Trash2 } from 'lucide-react';
import {
  ChangePasswordFormProps,
  TwoFactorCardProps,
  SessionsCardProps,
  DataPrivacyCardProps,
} from '@/types';

// ============================================================================
// 1. Change Password Form
// ============================================================================

export const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({
  passwordForm,
  passwordSaving,
  onPasswordFormChange,
  onChangePassword,
}) => (
  <form onSubmit={onChangePassword} className="space-y-4 max-w-md">
    <div>
      <label className="block text-xs font-label font-bold text-gray-700 mb-1.5">
        Current Password
      </label>
      <input
        type="password"
        required
        value={passwordForm.oldPassword || ''}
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
        value={passwordForm.newPassword || ''}
        onChange={(e) => onPasswordFormChange('newPassword', e.target.value)}
        placeholder="Min. 8 karakter, huruf besar, angka & simbol"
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
);

// ============================================================================
// 2. Two-Factor Authentication Card
// ============================================================================

export const TwoFactorCard: React.FC<TwoFactorCardProps> = ({
  twoFactorEnabled,
  loading2Fa,
  onStart2FaSetup,
  onOpenDisable2Fa,
}) => (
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
);

// ============================================================================
// 3. Sessions Management Card
// ============================================================================

export const SessionsCard: React.FC<SessionsCardProps> = ({
  sessionsInfo,
  loggingOutAll,
  onLogoutAllSessions,
}) => (
  <div className="pt-6 border-t border-gray-100 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="text-sm font-bold font-headline text-gray-900 flex items-center gap-2">
          <MonitorSmartphone size={16} className="text-sky-600" />
          <span>Manajemen Sesi & Keamanan Token</span>
        </h3>
        <p className="text-xs text-gray-400 mt-0.5">
          Sesi login dilindungi HTTP-only Refresh Cookie & rotasi token otomatis
        </p>
      </div>

      {onLogoutAllSessions && (
        <button
          type="button"
          onClick={onLogoutAllSessions}
          disabled={loggingOutAll}
          className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-label font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {loggingOutAll ? <Loader2 size={13} className="animate-spin" /> : <LogOut size={13} />}
          <span>Logout Semua Perangkat</span>
        </button>
      )}
    </div>

    <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        <span className="text-gray-700 font-label">
          Sesi Aktif: <strong>{sessionsInfo?.activeCount ?? 1} perangkat</strong>
        </span>
      </div>
      <span className="text-[11px] font-label font-bold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/25">
        HTTP-Only Cookie {sessionsInfo?.httpOnlyCookieActive ? 'Aktif' : 'Terverifikasi'}
      </span>
    </div>
  </div>
);

// ============================================================================
// 4. Data Privacy & Account Deletion Card
// ============================================================================

export const DataPrivacyCard: React.FC<DataPrivacyCardProps> = ({
  exportingData,
  onExportData,
  onOpenDeleteAccountModal,
}) => (
  <div className="pt-6 border-t border-gray-100 space-y-4">
    <div>
      <h3 className="text-sm font-bold font-headline text-gray-900">
        Privasi Data & Penghapusan Akun
      </h3>
      <p className="text-xs text-gray-400 mt-0.5">
        Kelola salinan data pribadi Anda atau ajukan penghapusan akun secara permanen
      </p>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      {onExportData && (
        <button
          type="button"
          onClick={onExportData}
          disabled={exportingData}
          className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-label font-bold transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {exportingData ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          <span>Unduh Data Pribadi (JSON)</span>
        </button>
      )}

      {onOpenDeleteAccountModal && (
        <button
          type="button"
          onClick={onOpenDeleteAccountModal}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-label font-bold transition flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Trash2 size={14} />
          <span>Hapus Akun</span>
        </button>
      )}
    </div>
  </div>
);
