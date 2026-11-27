import React from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle2, Copy, Loader2, LogOut } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import {
  Setup2FaModalProps,
  Disable2FaModalProps,
  LogoutConfirmModalProps,
} from '../../../../types';

export const Setup2FaModal: React.FC<Setup2FaModalProps> = ({
  isOpen,
  onClose,
  qrData,
  verificationCode,
  onVerificationCodeChange,
  loading2Fa,
  error2Fa,
  copiedKey,
  onCopyKey,
  onSubmit,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Setup 2FA Google Authenticator">
      <form onSubmit={onSubmit} className="space-y-4 font-body">
        <p className="text-xs text-gray-600">
          Pindai gambar QR Code di bawah menggunakan aplikasi <strong>Google Authenticator</strong> di ponsel Anda.
        </p>

        {qrData?.qrCode && (
          <div className="flex justify-center p-4 bg-white border border-gray-200 rounded-2xl shadow-xs">
            <img src={qrData.qrCode} alt="2FA QR Code" className="w-48 h-48 object-contain" />
          </div>
        )}

        {qrData?.manualKey && (
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-gray-500 uppercase block font-label font-bold">Kunci Manual:</span>
              <span className="font-mono font-bold text-gray-900 select-all">{qrData.manualKey}</span>
            </div>
            <button
              type="button"
              onClick={onCopyKey}
              className="p-1.5 hover:bg-gray-200 rounded-lg transition cursor-pointer text-gray-700"
              title="Salin Kunci"
            >
              {copiedKey ? <CheckCircle2 size={16} className="text-emerald-600" /> : <Copy size={16} />}
            </button>
          </div>
        )}

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">
            Masukkan 6-Digit Kode Verifikasi
          </label>
          <input
            type="text"
            maxLength={6}
            required
            autoFocus
            placeholder="000000"
            value={verificationCode}
            onChange={(e) => onVerificationCodeChange(e.target.value.replace(/\D/g, ''))}
            className="w-full text-center tracking-widest text-xl font-bold font-mono py-2.5 px-3 border border-gray-300 rounded-xl focus:ring-1 focus:ring-black outline-none"
          />
        </div>

        {error2Fa && (
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-label border border-rose-200">
            {error2Fa}
          </div>
        )}

        <button
          type="submit"
          disabled={loading2Fa || verificationCode.length < 6}
          className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold rounded-xl text-xs flex justify-center items-center gap-2 transition disabled:opacity-50 cursor-pointer shadow-xs"
        >
          {loading2Fa ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
          <span>Verifikasi & Aktifkan 2FA</span>
        </button>
      </form>
    </Modal>
  );
};

export const Disable2FaModal: React.FC<Disable2FaModalProps> = ({
  isOpen,
  onClose,
  disableCode,
  onDisableCodeChange,
  loading2Fa,
  error2Fa,
  onSubmit,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Konfirmasi Nonaktifkan 2FA">
      <form onSubmit={onSubmit} className="space-y-4 font-body">
        <div className="flex items-start gap-3 p-3 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-xs">
          <ShieldAlert size={18} className="shrink-0 text-amber-600 mt-0.5" />
          <span>
            Menonaktifkan 2FA akan mengurangi lapisan perlindungan akun Anda. Masukkan kode 6-digit saat ini untuk konfirmasi.
          </span>
        </div>

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">
            Kode Google Authenticator Saat Ini
          </label>
          <input
            type="text"
            maxLength={6}
            required
            autoFocus
            placeholder="000000"
            value={disableCode}
            onChange={(e) => onDisableCodeChange(e.target.value.replace(/\D/g, ''))}
            className="w-full text-center tracking-widest text-xl font-bold font-mono py-2.5 px-3 border border-gray-300 rounded-xl focus:ring-1 focus:ring-black outline-none"
          />
        </div>

        {error2Fa && (
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-label border border-rose-200">
            {error2Fa}
          </div>
        )}

        <button
          type="submit"
          disabled={loading2Fa || disableCode.length < 6}
          className="w-full py-2.5 bg-rose-600 text-white font-label font-bold rounded-xl text-xs flex justify-center items-center gap-2 hover:bg-rose-700 transition disabled:opacity-50 cursor-pointer shadow-xs"
        >
          {loading2Fa ? <Loader2 size={16} className="animate-spin" /> : <ShieldAlert size={16} />}
          <span>Konfirmasi Nonaktifkan</span>
        </button>
      </form>
    </Modal>
  );
};

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  onClose,
  displayName,
  loggingOut,
  onConfirm,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Konfirmasi Keluar">
      <div className="space-y-4 font-body text-xs">
        <p className="text-gray-600 leading-relaxed">
          Apakah Anda yakin ingin keluar dari akun <strong>{displayName}</strong>?
        </p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-xl font-label font-bold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loggingOut}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-label font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            {loggingOut ? <Loader2 size={13} className="animate-spin" /> : <LogOut size={13} />}
            <span>Keluar Sekarang</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasPassword?: boolean;
  loading: boolean;
  error: string;
  onConfirm: (payload: { currentPassword?: string; confirmText?: string }) => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  hasPassword = true,
  loading,
  error,
  onConfirm,
}) => {
  const [password, setPassword] = React.useState('');
  const [confirmText, setConfirmText] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(hasPassword ? { currentPassword: password } : { confirmText });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Hapus Akun Permanen">
      <form onSubmit={handleSubmit} className="space-y-4 font-body text-xs">
        <div className="flex items-start gap-3 p-3 bg-rose-50 text-rose-900 border border-rose-200 rounded-xl">
          <ShieldAlert size={18} className="shrink-0 text-rose-600 mt-0.5" />
          <span>
            Tindakan ini akan menghapus data pribadi, alamat, dan wishlist Anda secara permanen. Riwayat transaksi toko tetap diarsipkan secara anonim untuk kebutuhan pembukuan.
          </span>
        </div>

        {hasPassword ? (
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Masukkan Password Saat Ini untuk Konfirmasi
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password saat ini"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-rose-500 focus:border-rose-500 outline-none"
            />
          </div>
        ) : (
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Ketik <strong className="text-rose-600">HAPUS AKUN</strong> untuk konfirmasi
            </label>
            <input
              type="text"
              required
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="HAPUS AKUN"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-rose-500 focus:border-rose-500 outline-none"
            />
          </div>
        )}

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-label border border-rose-200">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-xl font-label font-bold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-label font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            {loading && <Loader2 size={13} className="animate-spin" />}
            <span>Ya, Hapus Akun Saya</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
