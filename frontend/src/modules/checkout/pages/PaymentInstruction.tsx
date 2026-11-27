import React, { useEffect } from 'react';
import { ChevronDown, ChevronUp, XCircle } from 'lucide-react';
import { PaymentInstructionProps } from '../../../types';
import { usePaymentInstructions } from '../hooks/usePaymentInstructions';
import {
  PaymentHeaderCard,
  PaymentVaCard,
  PaymentMandiriCard,
  PaymentQrisCard,
  PaymentSimulatorBanner,
} from '../components/PaymentInstructionCards';
import { PaymentSuccessCard } from '../components/PaymentSuccessCard';

// ── Sub-Komponen: Accordion Petunjuk Pembayaran ──
interface PaymentInstructionsAccordionProps {
  bankName: string;
  vaNumber: string;
  finalAmount: number;
}

const PaymentInstructionsAccordion: React.FC<PaymentInstructionsAccordionProps> = ({
  bankName,
  vaNumber,
  finalAmount,
}) => {
  const { activeAccordion, toggleAccordion } = usePaymentInstructions({ initialTab: 'mbanking' });
  const formattedAmount = `Rp ${finalAmount.toLocaleString('id-ID')}`;

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-3">
      <h3 className="text-sm font-bold font-headline text-gray-900 border-b border-gray-100 pb-2">
        Petunjuk Pembayaran
      </h3>

      {/* Tab 1: Mobile Banking */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggleAccordion('mbanking')}
          className="w-full p-3.5 flex items-center justify-between bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-800 text-left transition cursor-pointer"
        >
          <span>1. Pembayaran via Mobile Banking (m-BCA / Livin / BRImo / BNI Mobile)</span>
          {activeAccordion === 'mbanking' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {activeAccordion === 'mbanking' && (
          <div className="p-4 text-xs text-gray-600 space-y-1.5 bg-white font-body leading-relaxed border-t border-gray-100">
            <p>1. Buka aplikasi Mobile Banking di ponsel Anda.</p>
            <p>
              2. Pilih menu <strong>m-Transfer</strong> &gt; <strong>{bankName} Virtual Account / Virtual Account</strong>.
            </p>
            <p>
              3. Masukkan Nomor Virtual Account: <strong className="font-mono text-gray-900">{vaNumber}</strong>.
            </p>
            <p>
              4. Masukkan nominal transfer sesuai tagihan ({formattedAmount}).
            </p>
            <p>5. Masukkan PIN transaksi Anda dan simpan bukti pembayaran.</p>
          </div>
        )}
      </div>

      {/* Tab 2: ATM */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggleAccordion('atm')}
          className="w-full p-3.5 flex items-center justify-between bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-800 text-left transition cursor-pointer"
        >
          <span>2. Pembayaran via Mesin ATM</span>
          {activeAccordion === 'atm' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {activeAccordion === 'atm' && (
          <div className="p-4 text-xs text-gray-600 space-y-1.5 bg-white font-body leading-relaxed border-t border-gray-100">
            <p>1. Masukkan Kartu ATM dan PIN Anda di mesin ATM.</p>
            <p>
              2. Pilih menu <strong>Transaksi Lainnya</strong> &gt; <strong>Transfer</strong> &gt; <strong>Ke Rek Virtual Account</strong>.
            </p>
            <p>
              3. Masukkan Nomor Virtual Account: <strong className="font-mono text-gray-900">{vaNumber}</strong>.
            </p>
            <p>4. Konfirmasi data transaksi dan selesaikan pembayaran.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Komponen Utama: Halaman Instruksi Pembayaran ──
export const PaymentInstruction: React.FC<PaymentInstructionProps> = ({
  order,
  payment,
  totalGrand,
  navigate,
}) => {
  const {
    isPaid,
    isFailedOrExpired,
    paymentStatus,
    isCheckingStatus,
    checkStatusNow,
  } = usePaymentInstructions({
    orderId: order?.id,
    initialStatus: (order as any)?.status || (payment as any)?.transaction_status,
  });

  useEffect(() => {
    if (isPaid) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isPaid]);

  const finalAmount = Number(
    order?.total_amount ??
    payment?.gross_amount ??
    payment?.amount ??
    order?.total_price ??
    totalGrand ??
    0
  );

  const isMandiri = payment?.bank === 'MANDIRI' || payment?.payment_type === 'mandiri_bill';
  const isQris = payment?.payment_type === 'qris' || Boolean(payment?.qr_code_url);
  const isVa = Boolean(payment?.va_number) || (!isMandiri && !isQris);
  const bankName = payment?.bank || 'BCA';
  const vaNumber = payment?.va_number || '';
  const billKey = payment?.bill_key || '';
  const billerCode = payment?.biller_code || '';
  const qrUrl =
    payment?.qr_code_url ||
    `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=MIDTRANS_QRIS_${order?.order_number || 'ORDER'}`;

  const orderNumber = order?.order_number || `#${order?.id}`;

  // Jika pembayaran telah berhasil terkonfirmasi
  if (isPaid) {
    return (
      <div className="py-4">
        <PaymentSuccessCard
          orderNumber={orderNumber}
          finalAmount={finalAmount}
          bankName={bankName}
          onViewOrders={() => navigate('/profile?tab=orders')}
          onContinueShopping={() => navigate('/product')}
        />
      </div>
    );
  }

  // Jika pembayaran kedaluwarsa atau dibatalkan
  if (isFailedOrExpired) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
            <XCircle className="w-9 h-9" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-2xl font-black font-headline text-gray-900">
              {paymentStatus === 'expire' ? 'Waktu Pembayaran Berakhir' : 'Pembayaran Dibatalkan'}
            </h2>
            <p className="text-sm text-gray-500 font-body">
              Transaksi untuk pesanan <strong className="text-gray-900">{orderNumber}</strong> tidak dapat diproses karena{' '}
              {paymentStatus === 'expire' ? 'melewati batas waktu pembayaran' : 'dibatalkan'}.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/profile?tab=orders')}
              className="flex-1 py-3 px-4 rounded-xl bg-black text-white font-label font-bold text-xs hover:bg-gray-800 transition cursor-pointer"
            >
              Lihat Pesanan Saya
            </button>
            <button
              type="button"
              onClick={() => navigate('/product')}
              className="flex-1 py-3 px-4 rounded-xl border border-gray-300 text-gray-800 font-label font-bold text-xs hover:bg-gray-50 transition cursor-pointer"
            >
              Belanja Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 font-body">
      {/* 1. Header & Total Tagihan */}
      <PaymentHeaderCard
        orderNumber={orderNumber}
        finalAmount={finalAmount}
        expiryTime={payment?.expiry_time || order?.expiry_time}
        createdAt={order?.created_at || payment?.created_at}
        onCheckStatus={checkStatusNow}
        isCheckingStatus={isCheckingStatus}
      />

      {/* 2. Rekening Virtual Account / QRIS Box */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-4">
        {isVa && !isMandiri && !isQris && (
          <PaymentVaCard bankName={bankName} vaNumber={vaNumber} />
        )}

        {isMandiri && (
          <PaymentMandiriCard billerCode={billerCode} billKey={billKey} />
        )}

        {isQris && (
          <PaymentQrisCard qrUrl={qrUrl} />
        )}

        {/* 3. Simulator Sandbox Callout */}
        <PaymentSimulatorBanner />
      </div>

      {/* 4. Petunjuk Pembayaran Accordion */}
      <PaymentInstructionsAccordion
        bankName={bankName}
        vaNumber={vaNumber}
        finalAmount={finalAmount}
      />

    </div>
  );
};

export default PaymentInstruction;
