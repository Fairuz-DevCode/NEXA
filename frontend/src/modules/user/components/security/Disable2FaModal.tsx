import React from 'react';
import { ShieldAlert, Loader2 } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import { Disable2FaModalProps } from '../../../../types';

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

export default Disable2FaModal;
