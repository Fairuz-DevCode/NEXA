import React, { useState } from 'react';
import { Ticket, Tag, Check, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../shared/components/Modal';
import { Price } from '../../../shared';

export interface VoucherItem {
  code: string;
  title?: string;
  description?: string;
  discountType: string;
  discountLabel: string;
  discountValue: number;
  maxDiscount?: number | null;
  minPurchase: number;
  quota?: number | null;
  usedCount?: number;
  validUntil?: string | null;
  periodLabel?: string;
  active: boolean;
}

interface VoucherPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'product' | 'shipping';
  subtotal: number;
  shippingCost: number;
  vouchers: VoucherItem[];
  selectedCode: string | null;
  onSelectVoucher: (code: string | null) => void;
}

export const VoucherPickerModal: React.FC<VoucherPickerModalProps> = ({
  isOpen,
  onClose,
  type,
  subtotal,
  shippingCost,
  vouchers,
  selectedCode,
  onSelectVoucher,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'eligible' | 'ineligible'>('eligible');
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  // Filter based on voucher slot type
  const isTypeMatch = (v: VoucherItem) => {
    const isOngkir = (v.discountType || '').toLowerCase().includes('ongkir');
    return type === 'shipping' ? isOngkir : !isOngkir;
  };

  const now = new Date();
  const slotVouchers = vouchers.filter(isTypeMatch);

  // Split into eligible and ineligible
  const eligibleVouchers = slotVouchers.filter((v) => {
    if (!v.active) return false;
    if (v.validUntil && new Date(v.validUntil) < now) return false;
    if (v.quota !== null && v.quota !== undefined && (v.usedCount ?? 0) >= v.quota) return false;
    if (subtotal < v.minPurchase) return false;
    return true;
  });

  const ineligibleVouchers = slotVouchers.filter((v) => {
    return !eligibleVouchers.includes(v);
  });

  const handleApplyManual = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError(null);
    const clean = manualCode.trim().toUpperCase();
    if (!clean) return;

    // Check if in eligible
    const eligibleMatch = eligibleVouchers.find((v) => v.code.toUpperCase() === clean);
    if (eligibleMatch) {
      onSelectVoucher(eligibleMatch.code);
      setManualCode('');
      onClose();
      return;
    }

    // Check if exists in ineligible
    const ineligMatch = ineligibleVouchers.find((v) => v.code.toUpperCase() === clean);
    if (ineligMatch) {
      if (subtotal < ineligMatch.minPurchase) {
        const diff = ineligMatch.minPurchase - subtotal;
        setManualError(`Belum memenuhi syarat: belanja Rp ${diff.toLocaleString('id-ID')} lagi.`);
      } else {
        setManualError('Voucher ini sudah tidak berlaku atau kuota telah habis.');
      }
      return;
    }

    // Check if it belongs to other slot
    const otherSlot = vouchers.find((v) => v.code.toUpperCase() === clean);
    if (otherSlot) {
      if (type === 'product' && otherSlot.discountType.toLowerCase().includes('ongkir')) {
        setManualError('Kode ini adalah voucher gratis ongkir. Silakan gunakan di slot Voucher Ongkir.');
        return;
      }
      if (type === 'shipping' && !otherSlot.discountType.toLowerCase().includes('ongkir')) {
        setManualError('Kode ini adalah voucher belanja produk. Silakan gunakan di slot Voucher Belanja.');
        return;
      }
    }

    // Attempt direct selection if unknown (backend will validate)
    onSelectVoucher(clean);
    setManualCode('');
    onClose();
  };

  const title =
    type === 'product'
      ? 'Pilih Voucher Diskon Belanja'
      : 'Pilih Voucher Gratis / Subsidi Ongkir';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-xl">
      <div className="space-y-4">
        {/* Manual Voucher Input */}
        <form onSubmit={handleApplyManual} className="relative">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value);
                  setManualError(null);
                }}
                placeholder="Punya kode promo rahasia? Masukkan di sini"
                className="w-full pl-9 pr-3 py-2 text-xs font-mono uppercase bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
              />
              <Tag size={15} className="absolute left-3 top-2.5 text-gray-400" />
            </div>
            <button
              type="submit"
              disabled={!manualCode.trim()}
              className="px-4 py-2 text-xs font-bold font-headline bg-gray-900 text-white rounded-xl hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              Terapkan
            </button>
          </div>
          {manualError && (
            <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1 font-medium">
              <AlertCircle size={12} />
              {manualError}
            </p>
          )}
        </form>

        {/* Tabs: Dapat Digunakan vs Belum Memenuhi Syarat */}
        <div className="flex border-b border-gray-100 text-xs font-bold font-headline">
          <button
            type="button"
            onClick={() => setActiveTab('eligible')}
            className={`flex-1 pb-2.5 text-center transition border-b-2 cursor-pointer ${
              activeTab === 'eligible'
                ? 'border-sky-500 text-sky-600'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Dapat Digunakan ({eligibleVouchers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ineligible')}
            className={`flex-1 pb-2.5 text-center transition border-b-2 cursor-pointer ${
              activeTab === 'ineligible'
                ? 'border-sky-500 text-sky-600'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            Belum Memenuhi ({ineligibleVouchers.length})
          </button>
        </div>

        {/* Voucher List Content */}
        <div className="space-y-3 max-h-88 overflow-y-auto pr-1">
          {activeTab === 'eligible' ? (
            eligibleVouchers.length === 0 ? (
              <div className="py-8 text-center text-gray-400 space-y-2">
                <Ticket size={36} className="mx-auto stroke-[1.5] text-gray-300" />
                <p className="text-xs">Tidak ada voucher {type === 'product' ? 'diskon' : 'ongkir'} yang dapat digunakan saat ini.</p>
              </div>
            ) : (
              eligibleVouchers.map((v) => {
                const isSelected = selectedCode?.toUpperCase() === v.code.toUpperCase();
                return (
                  <div
                    key={v.code}
                    className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50/40 ring-1 ring-sky-500'
                        : 'border-gray-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-gray-900 bg-gray-100 px-2 py-0.5 rounded-md">
                          {v.code}
                        </span>
                        <span className="text-[10px] font-bold text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-md">
                          {v.discountLabel}
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 font-medium">
                        {v.title || v.description}
                      </p>
                      <div className="text-[10px] text-gray-400 flex flex-wrap gap-x-3">
                        <span>Min. Belanja: Rp {v.minPurchase.toLocaleString('id-ID')}</span>
                        {v.validUntil && (
                          <span>Berlaku s/d: {new Date(v.validUntil).toLocaleDateString('id-ID')}</span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          onSelectVoucher(null);
                        } else {
                          onSelectVoucher(v.code);
                          onClose();
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold font-headline transition shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                          : 'bg-sky-500 text-white hover:bg-sky-600'
                      }`}
                    >
                      {isSelected ? 'Batal' : 'Pakai'}
                    </button>
                  </div>
                );
              })
            )
          ) : (
            ineligibleVouchers.length === 0 ? (
              <div className="py-8 text-center text-gray-400 space-y-2">
                <Check size={36} className="mx-auto stroke-[1.5] text-emerald-500" />
                <p className="text-xs">Hebat! Semua voucher yang tersedia memenuhi syarat keranjang Anda.</p>
              </div>
            ) : (
              ineligibleVouchers.map((v) => {
                const isUnderMin = subtotal < v.minPurchase;
                const diff = v.minPurchase - subtotal;
                const isExpired = v.validUntil && new Date(v.validUntil) < now;
                const isOutOfQuota = v.quota !== null && v.quota !== undefined && (v.usedCount ?? 0) >= v.quota;

                return (
                  <div
                    key={v.code}
                    className="p-3.5 rounded-xl border border-dashed border-gray-200 bg-gray-50/60 opacity-80 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-md">
                          {v.code}
                        </span>
                        <span className="text-[10px] text-gray-500 bg-gray-200/80 px-2 py-0.5 rounded-md">
                          {v.discountLabel}
                        </span>
                      </div>
                      {isUnderMin ? (
                        <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          Kurang Rp {diff.toLocaleString('id-ID')}
                        </span>
                      ) : isOutOfQuota ? (
                        <span className="text-[10px] font-bold text-rose-500 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                          Kuota Habis
                        </span>
                      ) : isExpired ? (
                        <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">
                          Kedaluwarsa
                        </span>
                      ) : null}
                    </div>

                    <p className="text-xs text-gray-500">{v.title || v.description}</p>

                    {/* Shopee-style Upselling Nudge */}
                    {isUnderMin && (
                      <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between gap-2 text-xs">
                        <p className="text-[11px] text-amber-700 font-medium">
                          Beli sedikit lagi untuk mengaktifkan potongan ini
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            navigate('/catalog');
                          }}
                          className="flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:text-sky-700 cursor-pointer"
                        >
                          <ShoppingBag size={12} />
                          Tambah Belanja
                          <ArrowRight size={10} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )
          )}
        </div>
      </div>
    </Modal>
  );
};

export default VoucherPickerModal;
