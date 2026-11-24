import React from 'react';
import { Clock, Copy, Check, ShieldCheck, RefreshCw } from 'lucide-react';
import { useClipboard } from '../../../shared';

const getBankLogo = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('bca')) return '/img/payment/bca.svg';
  if (n.includes('mandiri')) return '/img/payment/mandiri.svg';
  if (n.includes('bni')) return '/img/payment/bni.svg';
  if (n.includes('bri')) return '/img/payment/bri.svg';
  if (n.includes('permata')) return '/img/payment/permata.svg';
  if (n.includes('cimb')) return '/img/payment/cimb.svg';
  return null;
};

// ── 1. Header Card (Status & Total Tagihan) ──
interface PaymentHeaderCardProps {
  orderNumber: string;
  finalAmount: number;
  onCheckStatus?: () => void;
  isCheckingStatus?: boolean;
}

export const PaymentHeaderCard: React.FC<PaymentHeaderCardProps> = ({
  orderNumber,
  finalAmount,
  onCheckStatus,
  isCheckingStatus = false,
}) => {
  const { copy, isCopied } = useClipboard();

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs text-center space-y-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-label font-bold border border-amber-200">
          <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
          <span>Selesaikan Pembayaran Dalam 23 Jam 59 Menit</span>
        </div>
        {onCheckStatus && (
          <button
            type="button"
            onClick={onCheckStatus}
            disabled={isCheckingStatus}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-label font-bold border border-blue-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-blue-600 ${isCheckingStatus ? 'animate-spin' : ''}`}
            />
            <span>{isCheckingStatus ? 'Mengecek...' : 'Cek Status Sekarang'}</span>
          </button>
        )}
      </div>

      <h2 className="text-xl font-black font-headline text-gray-900 pt-1">
        Menunggu Pembayaran
      </h2>
      <p className="text-xs text-gray-500 font-label">
        Nomor Pesanan: <strong className="text-gray-900">{orderNumber}</strong>
      </p>

      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mt-4 flex items-center justify-between">
        <div className="text-left">
          <span className="text-[11px] text-gray-500 font-label block uppercase">Total Tagihan</span>
          <span className="text-xl font-black font-headline text-emerald-600">
            Rp {finalAmount.toLocaleString('id-ID')}
          </span>
        </div>
        <button
          type="button"
          onClick={() => copy(String(finalAmount), 'amount')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-xs font-label font-bold text-gray-700 transition cursor-pointer"
        >
          {isCopied('amount') ? (
            <>
              <Check size={14} className="text-emerald-600" />
              <span className="text-emerald-600">Disalin</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Salin Jumlah</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ── 2. Virtual Account Card ──
interface PaymentVaCardProps {
  bankName: string;
  vaNumber: string;
}

export const PaymentVaCard: React.FC<PaymentVaCardProps> = ({ bankName, vaNumber }) => {
  const { copy, isCopied } = useClipboard();
  const bankLogo = getBankLogo(bankName);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          {bankLogo ? (
            <div className="w-13 h-9 rounded-xl bg-white border border-gray-200 p-1 flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src={bankLogo}
                alt={bankName}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xs font-headline">
              {bankName}
            </div>
          )}
          <div>
            <h3 className="text-sm font-bold font-headline text-gray-900">
              Bank {bankName} (Virtual Account)
            </h3>
            <span className="text-[11px] text-gray-500">Verifikasi Otomatis</span>
          </div>
        </div>
        <ShieldCheck className="w-5 h-5 text-emerald-600" />
      </div>

      {vaNumber ? (
        <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-100">
          <span className="text-xs text-gray-500 font-label block mb-1">
            Nomor Virtual Account
          </span>
          <div className="flex items-center justify-between gap-3">
            <span className="text-lg md:text-xl font-mono font-extrabold text-gray-900 tracking-wider select-all">
              {vaNumber}
            </span>
            <button
              type="button"
              onClick={() => copy(vaNumber, 'va')}
              className="px-3.5 py-1.5 rounded-lg bg-black text-white hover:bg-gray-800 text-xs font-label font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              {isCopied('va') ? (
                <>
                  <Check size={14} className="text-emerald-400" />
                  <span className="text-emerald-400">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Salin No. VA</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
          Nomor Virtual Account sedang disiapkan oleh payment gateway.
        </div>
      )}
    </div>
  );
};

// ── 3. Mandiri Bill Payment Card ──
interface PaymentMandiriCardProps {
  billerCode: string;
  billKey: string;
}

export const PaymentMandiriCard: React.FC<PaymentMandiriCardProps> = ({
  billerCode,
  billKey,
}) => {
  const { copy, isCopied } = useClipboard();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-13 h-9 rounded-xl bg-white border border-gray-200 p-1 flex items-center justify-center shrink-0 shadow-2xs">
            <img
              src="/img/payment/mandiri.svg"
              alt="Mandiri"
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <div>
            <h3 className="text-sm font-bold font-headline text-gray-900">
              Bank Mandiri (Bill Payment)
            </h3>
            <span className="text-[11px] text-gray-500">Verifikasi Otomatis</span>
          </div>
        </div>
        <ShieldCheck className="w-5 h-5 text-emerald-600" />
      </div>

      {billKey ? (
        <>
          <div className="bg-amber-50/40 p-3.5 rounded-xl border border-amber-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 font-label block">Kode Perusahaan (Biller Code)</span>
              <span className="text-base font-mono font-bold text-gray-900">{billerCode || '70012'}</span>
            </div>
            <button
              type="button"
              onClick={() => copy(billerCode || '70012', 'biller')}
              className="px-3 py-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-label font-bold text-gray-800 flex items-center gap-1 transition cursor-pointer"
            >
              {isCopied('biller') ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              <span>Salin</span>
            </button>
          </div>

          <div className="bg-amber-50/40 p-3.5 rounded-xl border border-amber-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 font-label block">Nomor Pembayaran (Bill Key)</span>
              <span className="text-base font-mono font-extrabold text-gray-900">{billKey}</span>
            </div>
            <button
              type="button"
              onClick={() => copy(billKey, 'billkey')}
              className="px-3 py-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-label font-bold text-gray-800 flex items-center gap-1 transition cursor-pointer"
            >
              {isCopied('billkey') ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              <span>Salin</span>
            </button>
          </div>
        </>
      ) : (
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
          Nomor Biller Mandiri sedang disiapkan oleh payment gateway.
        </div>
      )}
    </div>
  );
};

// ── 4. QRIS Card ──
interface PaymentQrisCardProps {
  qrUrl: string;
}

export const PaymentQrisCard: React.FC<PaymentQrisCardProps> = ({ qrUrl }) => (
  <div className="flex flex-col items-center justify-center p-6 bg-gray-50/60 rounded-xl border border-gray-150 text-center">
    <div className="mb-3">
      <img
        src="/img/payment/qris.svg"
        alt="QRIS Logo"
        className="h-7 w-auto object-contain mx-auto"
      />
    </div>
    <div className="p-3 bg-white rounded-2xl shadow-sm border border-gray-200 mb-3">
      <img src={qrUrl} alt="QRIS Code" className="w-56 h-56 object-contain" />
    </div>
    <span className="text-xs font-bold font-headline text-gray-800">
      Pindai QRIS Menggunakan Aplikasi E-Wallet / Bank Anda
    </span>
    <span className="text-[11px] text-gray-400 font-label mt-1">
      GoPay, ShopeePay, Dana, OVO, BCA, Livin, BRImo, dll.
    </span>
  </div>
);

// ── 5. Simulator Sandbox Banner ──
export const PaymentSimulatorBanner: React.FC = () => (
  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-150 text-xs text-emerald-800 flex items-center justify-between">
    <span>Gunakan simulator resmi Midtrans untuk simulasi pelunasan transfer di mode demo.</span>
    <a
      href="https://simulator.sandbox.midtrans.com/"
      target="_blank"
      rel="noreferrer"
      className="underline font-bold text-emerald-700 hover:text-emerald-900 shrink-0 ml-2"
    >
      Buka Simulator &gt;
    </a>
  </div>
);
