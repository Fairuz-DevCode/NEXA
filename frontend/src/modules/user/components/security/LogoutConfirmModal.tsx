import React from 'react';
import { Loader2, LogOut } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import { LogoutConfirmModalProps } from '../../../../types';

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

export default LogoutConfirmModal;
