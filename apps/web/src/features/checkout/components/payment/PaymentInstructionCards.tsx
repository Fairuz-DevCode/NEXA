import React from 'react';
import { Copy, Check, ShieldCheck } from 'lucide-react';
import { useClipboard } from '@/lib/use-clipboard';
import {
  PaymentCountdownTimerProps,
  PaymentHeaderCardProps,
  PaymentVaCardProps,
  PaymentMandiriCardProps,
  PaymentQrisCardProps,
} from '@/types';
import bcaLogo from '@/assets/img/payment/bca.svg';
import bniLogo from '@/assets/img/payment/bni.svg';
import briLogo from '@/assets/img/payment/bri.svg';
import cimbLogo from '@/assets/img/payment/cimb.svg';
import mandiriLogo from '@/assets/img/payment/mandiri.svg';
import permataLogo from '@/assets/img/payment/permata.svg';
import qrisLogo from '@/assets/img/payment/qris.svg';

const getBankLogo = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('bca')) return bcaLogo;
  if (n.includes('mandiri')) return mandiriLogo;
  if (n.includes('bni')) return bniLogo;
  if (n.includes('bri')) return briLogo;
  if (n.includes('permata')) return permataLogo;
  if (n.includes('cimb')) return cimbLogo;
  return null;
};

export const PaymentCountdownTimer: React.FC<PaymentCountdownTimerProps> = ({
  hours,
  minutes,
  seconds,
  isExpired,
}) => (
  <div className="flex flex-col items-center justify-center my-3">
    <div className="flex items-baseline justify-center gap-2 sm:gap-4 font-mono font-black select-none">
      <div className="flex flex-col items-center">
        <span className="text-4xl sm:text-5xl md:text-6xl text-gray-900 tracking-tight leading-none">
          {hours}
        </span>
        <span className="text-[11px] sm:text-xs font-bold font-label uppercase tracking-widest text-gray-400 mt-2">
          Jam
        </span>
      </div>

      <span className="text-3xl sm:text-4xl md:text-5xl text-gray-300 font-mono font-bold leading-none select-none pb-5">
        :
      </span>

      <div className="flex flex-col items-center">
        <span className="text-4xl sm:text-5xl md:text-6xl text-gray-900 tracking-tight leading-none">
          {minutes}
        </span>
        <span className="text-[11px] sm:text-xs font-bold font-label uppercase tracking-widest text-gray-400 mt-2">
          Menit
        </span>
      </div>

      <span className="text-3xl sm:text-4xl md:text-5xl text-gray-300 font-mono font-bold leading-none select-none pb-5">
        :
      </span>

      <div className="flex flex-col items-center">
        <span className="text-4xl sm:text-5xl md:text-6xl text-rose-600 tracking-tight leading-none">
          {seconds}
        </span>
        <span className="text-[11px] sm:text-xs font-bold font-label uppercase tracking-widest text-rose-500 mt-2">
          Detik
        </span>
      </div>
    </div>

    <p className="text-[11px] sm:text-xs text-gray-500 font-body text-center mt-3">
      Selesaikan pembayaran Anda sebelum waktu habis agar pesanan tidak dibatalkan otomatis.
    </p>

    {isExpired && (
      <span className="mt-2 text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
        Waktu pembayaran telah kedaluwarsa
      </span>
    )}
  </div>
);

export const PaymentHeaderCard: React.FC<PaymentHeaderCardProps> = ({
  orderNumber,
  finalAmount,
  countdown,
  onCheckStatus,
  isCheckingStatus,
}) => {
  const { copy, isCopied } = useClipboard();

  return (
    <div className="bg-white p-6 sm:p-7 rounded-2xl border border-gray-200 shadow-xs text-center space-y-3">
      <div className="space-y-1">
        <h2 className="text-2xl sm:text-3xl font-black font-headline text-gray-900 tracking-tight">
          Menunggu Pembayaran
        </h2>
        <p className="text-xs text-gray-500 font-label">
          Nomor Pesanan: <strong className="text-gray-900 font-mono font-bold">{orderNumber}</strong>
        </p>
      </div>

      <PaymentCountdownTimer {...countdown} />

      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mt-4 flex items-center justify-between">
        <div className="text-left">
          <span className="text-[11px] text-gray-500 font-label block uppercase">Total Tagihan</span>
          <span className="text-xl font-black font-headline text-emerald-600">
            Rp {finalAmount.toLocaleString('id-ID')}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onCheckStatus && (
            <button
              type="button"
              onClick={onCheckStatus}
              disabled={isCheckingStatus}
              className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-xs font-label font-bold text-gray-700 transition cursor-pointer disabled:opacity-50"
            >
              {isCheckingStatus ? 'Memeriksa...' : 'Cek Status'}
            </button>
          )}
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
    </div>
  );
};

export const PaymentVaCard: React.FC<PaymentVaCardProps> = ({ bankName, vaNumber }) => {
  const { copy, isCopied } = useClipboard();
  const bankLogo = getBankLogo(bankName);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {bankLogo ? (
            <img
              src={bankLogo}
              alt={bankName}
              className="h-7.5 sm:h-8.5 w-auto max-w-[85px] object-contain shrink-0"
            />
          ) : (
            <div className="px-2.5 py-1 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs font-headline">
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
        <div className="bg-blue-50/40 dark:bg-[#0D1320] p-4 rounded-xl border border-blue-100 dark:border-slate-700/80">
          <span className="text-xs text-gray-500 dark:text-slate-400 font-label block mb-1">
            Nomor Virtual Account
          </span>
          <div className="flex items-center justify-between gap-3">
            <span className="text-lg md:text-xl font-mono font-extrabold text-gray-900 dark:text-slate-100 tracking-wider select-all">
              {vaNumber}
            </span>
            <button
              type="button"
              onClick={() => copy(vaNumber, 'va')}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-label font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-xs"
            >
              {isCopied('va') ? (
                <>
                  <Check size={14} className="text-emerald-300" />
                  <span className="text-emerald-300">Tersalin</span>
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

export const PaymentMandiriCard: React.FC<PaymentMandiriCardProps> = ({
  billerCode,
  billKey,
}) => {
  const { copy, isCopied } = useClipboard();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <img
            src={mandiriLogo}
            alt="Mandiri"
            className="h-7.5 sm:h-8.5 w-auto max-w-[85px] object-contain shrink-0"
          />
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
          <div className="bg-amber-50/40 dark:bg-[#0D1320] p-3.5 rounded-xl border border-amber-100 dark:border-slate-700/80 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 dark:text-slate-400 font-label block">Kode Perusahaan (Biller Code)</span>
              <span className="text-base font-mono font-bold text-gray-900 dark:text-slate-100">{billerCode || '70012'}</span>
            </div>
            <button
              type="button"
              onClick={() => copy(billerCode || '70012', 'biller')}
              className="px-3 py-1 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-xs font-label font-bold text-gray-800 dark:text-slate-100 flex items-center gap-1 transition cursor-pointer"
            >
              {isCopied('biller') ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              <span>Salin</span>
            </button>
          </div>

          <div className="bg-amber-50/40 dark:bg-[#0D1320] p-3.5 rounded-xl border border-amber-100 dark:border-slate-700/80 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 dark:text-slate-400 font-label block">Nomor Pembayaran (Bill Key)</span>
              <span className="text-base font-mono font-extrabold text-gray-900 dark:text-slate-100">{billKey}</span>
            </div>
            <button
              type="button"
              onClick={() => copy(billKey, 'billkey')}
              className="px-3 py-1 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-xs font-label font-bold text-gray-800 dark:text-slate-100 flex items-center gap-1 transition cursor-pointer"
            >
              {isCopied('billkey') ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              <span>Salin</span>
            </button>
          </div>
        </>
      ) : (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300">
          Nomor Biller Mandiri sedang disiapkan oleh payment gateway.
        </div>
      )}
    </div>
  );
};

export const PaymentQrisCard: React.FC<PaymentQrisCardProps> = ({ qrUrl }) => (
  <div className="flex flex-col items-center justify-center p-6 bg-gray-50/60 dark:bg-[#0D1320] rounded-xl border border-gray-150 dark:border-slate-700/80 text-center">
    <div className="mb-3">
      <img
        src={qrisLogo}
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

export const PaymentSimulatorBanner: React.FC = () => (
  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/35 rounded-xl border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
    <span>Gunakan simulator resmi Midtrans untuk simulasi pelunasan transfer di mode demo.</span>
    <a
      href="https://simulator.sandbox.midtrans.com/"
      target="_blank"
      rel="noreferrer"
      className="underline font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 shrink-0 ml-2"
    >
      Buka Simulator &gt;
    </a>
  </div>
);
