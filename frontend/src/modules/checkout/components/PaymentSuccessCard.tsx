import React from 'react';
import { CheckCircle2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button, Price, Badge } from '../../../shared';

interface PaymentSuccessCardProps {
  orderNumber: string;
  finalAmount: number;
  paymentType?: string;
  bankName?: string;
  onViewOrders: () => void;
  onContinueShopping: () => void;
}

export const PaymentSuccessCard: React.FC<PaymentSuccessCardProps> = ({
  orderNumber,
  finalAmount,
  paymentType = 'Transfer Bank',
  bankName,
  onViewOrders,
  onContinueShopping,
}) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm text-center max-w-xl mx-auto space-y-6 animate-in zoom-in-95 duration-300">
      {/* Animated Green Badge Icon */}
      <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
        <CheckCircle2 className="w-12 h-12 stroke-[2.2]" />
      </div>

      <div className="space-y-1.5">
        <Badge variant="success" size="md" className="rounded-full px-3 py-1 mb-2">
          PEMBAYARAN DITERIMA
        </Badge>
        <h2 className="text-2xl font-black font-headline text-gray-900 tracking-tight">
          Pembayaran Berhasil!
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 font-body max-w-md mx-auto">
          Terima kasih! Pembayaran untuk pesanan{' '}
          <strong className="text-gray-900">{orderNumber}</strong> telah kami terima. Penjual sedang menyiapkan pesanan Anda untuk dikirimkan.
        </p>
      </div>

      {/* Rincian Transaksi */}
      <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-150 text-left text-xs font-body space-y-2.5">
        <div className="flex justify-between items-center text-gray-600">
          <span>Nomor Pesanan</span>
          <span className="font-bold text-gray-900 font-mono">{orderNumber}</span>
        </div>
        <div className="flex justify-between items-center text-gray-600">
          <span>Metode Pembayaran</span>
          <span className="font-semibold text-gray-900">
            {bankName ? `Bank ${bankName}` : paymentType}
          </span>
        </div>
        <div className="flex justify-between items-center text-gray-600">
          <span>Status Pembayaran</span>
          <span className="font-bold text-emerald-600 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
            Lunas / Terverifikasi
          </span>
        </div>
        <div className="border-t border-gray-200/80 pt-2.5 flex justify-between items-center font-bold text-sm">
          <span className="text-gray-900">Total Dibayar</span>
          <Price amount={finalAmount} size="lg" variant="highlight" />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <Button
          type="button"
          variant="blue"
          size="lg"
          fullWidth
          icon={ShoppingBag}
          onClick={onViewOrders}
        >
          Lihat Pesanan Saya
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          fullWidth
          iconRight={ArrowRight}
          onClick={onContinueShopping}
        >
          Belanja Lagi
        </Button>
      </div>
    </div>
  );
};

export default PaymentSuccessCard;
