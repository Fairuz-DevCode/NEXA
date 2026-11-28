import React, { useState } from 'react';
import { ShieldAlert, Loader2 } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import { DeleteAccountModalProps } from '../../../../types';

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  hasPassword = true,
  loading,
  error,
  onConfirm,
}) => {
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');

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

export default DeleteAccountModal;
