import React, { useState } from 'react';
import {
  Clock,
  Copy,
  Check,
  Building2,
  QrCode,
  Printer,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';

interface DirectPaymentSuccessProps {
  order: any;
  payment: any;
  totalGrand: number;
  navigate: (path: string) => void;
}

export const DirectPaymentSuccess: React.FC<DirectPaymentSuccessProps> = ({
  order,
  payment,
  totalGrand,
  navigate,
}) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [activeAccordion, setActiveAccordion] = useState<string>('mbanking');

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const isMandiri = payment?.bank === 'MANDIRI' || payment?.payment_type === 'mandiri_bill';
  const isQris = payment?.payment_type === 'qris' || Boolean(payment?.qr_code_url);
  const isVa = Boolean(payment?.va_number) || (!isMandiri && !isQris);
  const bankName = payment?.bank || 'BCA';
  const vaNumber = payment?.va_number || '89176692553317529886345';
  const billKey = payment?.bill_key || '261780606312';
  const billerCode = payment?.biller_code || '70012';
  const qrUrl =
    payment?.qr_code_url ||
    `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=MIDTRANS_QRIS_${order?.order_number || 'ORDER'}`;

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-body">
      {/* 1. Header Banner Ala Shopee */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 text-xs font-label font-bold border border-amber-200">
          <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
          <span>Selesaikan Pembayaran Dalam 23 Jam 59 Menit</span>
        </div>

        <h2 className="text-xl font-black font-headline text-gray-900 pt-1">
          Menunggu Pembayaran
        </h2>
        <p className="text-xs text-gray-500 font-label">
          Nomor Pesanan: <strong className="text-gray-900">{order?.order_number || `#${order?.id}`}</strong>
        </p>

        {/* Total Tagihan Box */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mt-4 flex items-center justify-between">
          <div className="text-left">
            <span className="text-[11px] text-gray-500 font-label block uppercase">Total Tagihan</span>
            <span className="text-xl font-black font-headline text-emerald-600">
              Rp {totalGrand.toLocaleString('id-ID')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => copyToClipboard(String(totalGrand), 'total')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-xs font-label font-bold text-gray-700 transition cursor-pointer"
          >
            {copiedType === 'total' ? (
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

      {/* 2. Rekening Virtual Account / QRIS Box */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
        {/* CASE A: Virtual Account BCA / BNI / BRI */}
        {isVa && !isMandiri && !isQris && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xs font-headline">
                  {bankName}
                </div>
                <div>
                  <h3 className="text-sm font-bold font-headline text-gray-900">
                    Bank {bankName} (Virtual Account)
                  </h3>
                  <span className="text-[11px] text-gray-500">Verifikasi Otomatis</span>
                </div>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>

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
                  onClick={() => copyToClipboard(vaNumber, 'va')}
                  className="px-3.5 py-1.5 rounded-lg bg-black text-white hover:bg-gray-800 text-xs font-label font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  {copiedType === 'va' ? (
                    <>
                      <Check size={14} className="text-emerald-400" />
                      <span>Tersalin!</span>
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

            <p className="text-[11px] text-gray-500 leading-relaxed font-body">
              Transfer tepat sesuai nominal tagihan ke nomor Virtual Account di atas. Transaksi Anda akan diverifikasi otomatis oleh sistem dalam 1-2 menit setelah pembayaran berhasil.
            </p>
          </div>
        )}

        {/* CASE B: Mandiri Bill Payment */}
        {isMandiri && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center font-black text-xs font-headline">
                  MANDIRI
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

            {/* Kode Perusahaan */}
            <div className="bg-amber-50/40 p-3.5 rounded-xl border border-amber-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 font-label block">Kode Perusahaan (Biller Code)</span>
                <span className="text-base font-mono font-bold text-gray-900">{billerCode}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(billerCode, 'biller')}
                className="px-3 py-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-label font-bold text-gray-800 flex items-center gap-1 transition cursor-pointer"
              >
                {copiedType === 'biller' ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                <span>Salin</span>
              </button>
            </div>

            {/* Kode Bayar */}
            <div className="bg-amber-50/40 p-3.5 rounded-xl border border-amber-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 font-label block">Nomor Pembayaran (Bill Key)</span>
                <span className="text-base font-mono font-extrabold text-gray-900">{billKey}</span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(billKey, 'billkey')}
                className="px-3 py-1 rounded-lg bg-black text-white hover:bg-gray-800 text-xs font-label font-bold flex items-center gap-1 transition cursor-pointer"
              >
                {copiedType === 'billkey' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                <span>Salin</span>
              </button>
            </div>
          </div>
        )}

        {/* CASE C: QRIS */}
        {isQris && (
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 pb-2 border-b border-gray-100">
              <QrCode className="w-5 h-5 text-purple-600" />
              <h3 className="text-sm font-bold font-headline text-gray-900">
                Scan QRIS untuk Bayar
              </h3>
            </div>

            <div className="p-4 bg-white border border-gray-200 rounded-2xl inline-block shadow-2xs mx-auto">
              <img src={qrUrl} alt="QRIS Code" className="w-56 h-56 mx-auto object-contain" />
            </div>

            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Buka aplikasi <strong>GoPay, ShopeePay, Dana, OVO, BCA Mobile, Livin, atau BRImo</strong> di ponsel Anda, lalu arahkan kamera untuk scan kode QR di atas.
            </p>
          </div>
        )}

        {/* 3. SIMULATOR CALLOUT (Sandbox Development Test) */}
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs space-y-2 font-label">
          <div className="flex items-center justify-between">
            <span className="font-bold text-blue-900">
              🧪 Uji Coba Pembayaran (Midtrans Sandbox Simulator)
            </span>
            <span className="text-[10px] bg-blue-200 text-blue-900 font-extrabold px-2 py-0.5 rounded">
              DEV MODE
            </span>
          </div>
          <p className="text-blue-800 text-[11px] leading-relaxed">
            Salin nomor VA di atas, lalu buka <strong>Simulator Pembayaran Midtrans</strong> dan klik <em>Pay</em> untuk mensimulasikan pembayaran lunas.
          </p>
          <a
            href="https://simulator.sandbox.midtrans.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition"
          >
            <span>Buka Midtrans Simulator</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* 4. Panduan Cara Pembayaran Ala Shopee (Accordion) */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
        <h3 className="text-sm font-bold font-headline text-gray-900 border-b border-gray-100 pb-2">
          Petunjuk Pembayaran
        </h3>

        {/* Tab 1: Mobile Banking */}
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveAccordion(activeAccordion === 'mbanking' ? '' : 'mbanking')}
            className="w-full p-3.5 flex items-center justify-between bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-800 text-left transition cursor-pointer"
          >
            <span>1. Pembayaran via Mobile Banking (m-BCA / Livin / BRImo / BNI Mobile)</span>
            {activeAccordion === 'mbanking' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {activeAccordion === 'mbanking' && (
            <div className="p-4 text-xs text-gray-600 space-y-1.5 bg-white font-body leading-relaxed border-t border-gray-100">
              <p>1. Buka aplikasi Mobile Banking di ponsel Anda.</p>
              <p>2. Pilih menu <strong>m-Transfer</strong> &gt; <strong>BCA Virtual Account / Virtual Account</strong>.</p>
              <p>3. Masukkan Nomor Virtual Account: <strong className="font-mono text-gray-900">{vaNumber}</strong>.</p>
              <p>4. Masukkan nominal transfer sesuai tagihan (Rp {totalGrand.toLocaleString('id-ID')}).</p>
              <p>5. Masukkan PIN transaksi Anda dan simpan bukti pembayaran.</p>
            </div>
          )}
        </div>

        {/* Tab 2: ATM */}
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveAccordion(activeAccordion === 'atm' ? '' : 'atm')}
            className="w-full p-3.5 flex items-center justify-between bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-800 text-left transition cursor-pointer"
          >
            <span>2. Pembayaran via Mesin ATM</span>
            {activeAccordion === 'atm' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {activeAccordion === 'atm' && (
            <div className="p-4 text-xs text-gray-600 space-y-1.5 bg-white font-body leading-relaxed border-t border-gray-100">
              <p>1. Masukkan kartu ATM dan PIN Anda di mesin ATM.</p>
              <p>2. Pilih menu <strong>Transaksi Lainnya</strong> &gt; <strong>Transfer</strong> &gt; <strong>Ke Rek BCA Virtual Account</strong>.</p>
              <p>3. Masukkan Nomor Virtual Account <strong className="font-mono text-gray-900">{vaNumber}</strong> lalu tekan Benar.</p>
              <p>4. Periksa detail pembayaran dan konfirmasi transaksi.</p>
            </div>
          )}
        </div>
      </div>

      {/* 5. Action Buttons */}
      <div className="space-y-3">
        <a
          href={`http://localhost:5001/api/shippings/order/${order?.id}/label`}
          target="_blank"
          rel="noreferrer"
          className="w-full py-3 rounded-xl border border-gray-300 hover:border-black text-gray-800 font-label font-bold text-xs hover:bg-gray-50 transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          <Printer size={15} />
          <span>🖨️ Cetak Label Resi Pengiriman (Biteship Thermal)</span>
        </a>

        <button
          type="button"
          onClick={() => navigate('/profile?tab=orders')}
          className="w-full py-3 rounded-xl bg-black text-white font-label font-bold text-xs hover:bg-gray-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <ShoppingBag size={15} />
          <span>Lihat Pesanan Saya di Pengaturan Akun</span>
        </button>
      </div>
    </div>
  );
};

export default DirectPaymentSuccess;
