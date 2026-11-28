import React from 'react';
import { ShieldCheck, CheckCircle2, Copy, Loader2 } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import { Setup2FaModalProps } from '../../../../types';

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

export default Setup2FaModal;
