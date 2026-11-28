import React from 'react';
import { Ticket, Tag, Check, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import Modal from '../../../../shared/components/Modal';
import {
  VoucherPickerModalProps,
  VoucherManualInputProps,
  VoucherTabsHeaderProps,
  VoucherEligibleItemProps,
  VoucherIneligibleItemProps,
} from '../../../../types';

const VoucherManualInput: React.FC<VoucherManualInputProps> = ({
  manualCode,
  manualError,
  onCodeChange,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} className="relative">
    <div className="flex gap-2">
      <div className="relative flex-1">
        <input
          type="text"
          value={manualCode}
          onChange={(e) => onCodeChange(e.target.value)}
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
);

const VoucherTabsHeader: React.FC<VoucherTabsHeaderProps> = ({
  activeTab,
  onTabChange,
  eligibleCount,
  ineligibleCount,
}) => (
  <div className="flex border-b border-gray-100 text-xs font-bold font-headline">
    <button
      type="button"
      onClick={() => onTabChange('eligible')}
      className={`flex-1 pb-2.5 text-center transition border-b-2 cursor-pointer ${
        activeTab === 'eligible'
          ? 'border-sky-500 text-sky-600'
          : 'border-transparent text-gray-400 hover:text-gray-600'
      }`}
    >
      Dapat Digunakan ({eligibleCount})
    </button>
    <button
      type="button"
      onClick={() => onTabChange('ineligible')}
      className={`flex-1 pb-2.5 text-center transition border-b-2 cursor-pointer ${
        activeTab === 'ineligible'
          ? 'border-sky-500 text-sky-600'
          : 'border-transparent text-gray-400 hover:text-gray-600'
      }`}
    >
      Belum Memenuhi ({ineligibleCount})
    </button>
  </div>
);

const VoucherEligibleItem: React.FC<VoucherEligibleItemProps> = ({
  voucher,
  isSelected,
  onSelect,
}) => (
  <div
    className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
      isSelected
        ? 'border-sky-500 bg-sky-50/40 ring-1 ring-sky-500'
        : 'border-gray-200 bg-white hover:border-sky-300'
    }`}
  >
    <div className="space-y-1 flex-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono font-black text-gray-900 bg-gray-100 px-2 py-0.5 rounded-md">
          {voucher.code}
        </span>
        <span className="text-[10px] font-bold text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-md">
          {voucher.discountLabel}
        </span>
      </div>
      <p className="text-xs text-gray-700 font-medium">
        {voucher.title || voucher.description}
      </p>
      <div className="text-[10px] text-gray-400 flex flex-wrap gap-x-3">
        <span>Min. Belanja: Rp {voucher.minPurchase.toLocaleString('id-ID')}</span>
        {voucher.validUntil && (
          <span>Berlaku s/d: {new Date(voucher.validUntil).toLocaleDateString('id-ID')}</span>
        )}
      </div>
    </div>

    <button
      type="button"
      onClick={onSelect}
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

const VoucherIneligibleItem: React.FC<VoucherIneligibleItemProps> = ({
  voucher,
  subtotal,
  now,
  onAddMoreItems,
}) => {
  const isUnderMin = subtotal < voucher.minPurchase;
  const diff = voucher.minPurchase - subtotal;
  const isExpired = voucher.validUntil && new Date(voucher.validUntil) < now;
  const isOutOfQuota = voucher.quota !== null && voucher.quota !== undefined && (voucher.usedCount ?? 0) >= voucher.quota;

  return (
    <div className="p-3.5 rounded-xl border border-dashed border-gray-200 bg-gray-50/60 opacity-80 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-md">
            {voucher.code}
          </span>
          <span className="text-[10px] text-gray-500 bg-gray-200/80 px-2 py-0.5 rounded-md">
            {voucher.discountLabel}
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

      <p className="text-xs text-gray-500">{voucher.title || voucher.description}</p>

      {isUnderMin && (
        <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between gap-2 text-xs">
          <p className="text-[11px] text-amber-700 font-medium">
            Beli sedikit lagi untuk mengaktifkan potongan ini
          </p>
          <button
            type="button"
            onClick={onAddMoreItems}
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
};

export const VoucherPickerModal: React.FC<VoucherPickerModalProps> = ({
  isOpen,
  onClose,
  title,
  type,
  subtotal,
  now,
  activeTab,
  onTabChange,
  manualCode,
  manualError,
  onManualCodeChange,
  onApplyManual,
  eligibleVouchers,
  ineligibleVouchers,
  selectedCode,
  onSelectVoucher,
  onAddMoreItems,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-xl">
      <div className="space-y-4">
        <VoucherManualInput
          manualCode={manualCode}
          manualError={manualError}
          onCodeChange={onManualCodeChange}
          onSubmit={onApplyManual}
        />

        <VoucherTabsHeader
          activeTab={activeTab}
          onTabChange={onTabChange}
          eligibleCount={eligibleVouchers.length}
          ineligibleCount={ineligibleVouchers.length}
        />

        <div className="space-y-3 max-h-88 overflow-y-auto pr-1">
          {activeTab === 'eligible' ? (
            eligibleVouchers.length === 0 ? (
              <div className="py-8 text-center text-gray-400 space-y-2">
                <Ticket size={36} className="mx-auto stroke-[1.5] text-gray-300" />
                <p className="text-xs">
                  Tidak ada voucher {type === 'product' ? 'diskon' : 'ongkir'} yang dapat digunakan saat ini.
                </p>
              </div>
            ) : (
              eligibleVouchers.map((v) => (
                <VoucherEligibleItem
                  key={v.code}
                  voucher={v}
                  isSelected={selectedCode?.toUpperCase() === v.code.toUpperCase()}
                  onSelect={() => {
                    if (selectedCode?.toUpperCase() === v.code.toUpperCase()) {
                      onSelectVoucher(null);
                    } else {
                      onSelectVoucher(v.code);
                      onClose();
                    }
                  }}
                />
              ))
            )
          ) : (
            ineligibleVouchers.length === 0 ? (
              <div className="py-8 text-center text-gray-400 space-y-2">
                <Check size={36} className="mx-auto stroke-[1.5] text-emerald-500" />
                <p className="text-xs">Hebat! Semua voucher yang tersedia memenuhi syarat keranjang Anda.</p>
              </div>
            ) : (
              ineligibleVouchers.map((v) => (
                <VoucherIneligibleItem
                  key={v.code}
                  voucher={v}
                  subtotal={subtotal}
                  now={now}
                  onAddMoreItems={onAddMoreItems}
                />
              ))
            )
          )}
        </div>
      </div>
    </Modal>
  );
};

export default VoucherPickerModal;
