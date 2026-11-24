import React from 'react';
import { ShieldCheck, Mail, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { MfaVerificationViewProps } from '../../../types';

export const MfaVerificationView: React.FC<MfaVerificationViewProps> = ({
  email,
  otpCode,
  otpMode,
  verifyingMfa,
  errorMessage,
  onOtpCodeChange,
  onOtpModeChange,
  onSubmit,
  onSendEmailOtp,
  onBackToLogin,
}) => {
  return (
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
            : `Kode verifikasi telah dikirim ke email ${email}.`}
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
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
            onChange={(e) => onOtpCodeChange(e.target.value.replace(/\D/g, ''))}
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
              onClick={onSendEmailOtp}
              className="text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              Kirim kode cadangan ke Email
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOtpModeChange('totp')}
              className="text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:underline"
            >
              Gunakan Google Authenticator
            </button>
          )}

          <button
            type="button"
            onClick={onBackToLogin}
            className="text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1 mt-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Form Login
          </button>
        </div>
      </form>
    </div>
  );
};
