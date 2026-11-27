import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertTriangle, Trash2, XCircle, Loader2 } from 'lucide-react';

export type ConfirmVariant = 'primary' | 'success' | 'danger' | 'warning';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  subMessage?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  loading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  subMessage,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  variant = 'primary',
  loading = false,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, loading]);

  if (!isOpen) return null;

  const variantStyles = {
    primary: {
      iconBg: 'bg-sky-50 text-sky-600 border-sky-100',
      icon: <CheckCircle2 className="w-6 h-6 text-sky-600" />,
      btnBg: 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/20',
    },
    success: {
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-600" />,
      btnBg: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20',
    },
    danger: {
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
      icon: <XCircle className="w-6 h-6 text-rose-600" />,
      btnBg: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20',
    },
    warning: {
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      icon: <AlertTriangle className="w-6 h-6 text-amber-600" />,
      btnBg: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20',
    },
  }[variant];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={() => {
          if (!loading) onClose();
        }}
      />

      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 z-10 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200 p-6"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-40 cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Icon Badge */}
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center border mb-4 shadow-xs ${variantStyles.iconBg}`}
          >
            {variantStyles.icon}
          </div>

          {/* Title */}
          <h3 className="text-base sm:text-lg font-bold font-headline text-gray-900 mb-2">
            {title}
          </h3>

          {/* Message */}
          <div className="text-xs sm:text-sm text-gray-600 font-body leading-relaxed mb-1">
            {message}
          </div>

          {/* Sub Message / Extra context */}
          {subMessage && (
            <p className="text-xs text-gray-400 font-label mt-1">
              {subMessage}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-3 w-full mt-6 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-label font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer disabled:opacity-50"
            >
              {cancelText}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={`flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-label font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${variantStyles.btnBg}`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>{confirmText}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
