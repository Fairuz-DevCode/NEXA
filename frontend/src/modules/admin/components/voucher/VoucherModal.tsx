import React from 'react';
import Modal from '../../../../shared/components/Modal';
import { Button } from '../../../../shared';
import { VoucherModalProps, VoucherInputFieldProps } from '../../../../types';

// ─── Sub-components ───────────────────────────────────────────────────────────

export const VoucherInputField: React.FC<VoucherInputFieldProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  uppercase = false,
  min,
}) => (
  <div>
    <label className="block text-xs font-label font-bold text-gray-700 mb-1">{label}</label>
    <input
      type={type}
      required={required}
      min={min}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(uppercase ? e.target.value.toUpperCase() : e.target.value)}
      className={`w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none ${
        uppercase ? 'font-mono font-bold uppercase' : ''
      }`}
    />
  </div>
);

// ─── Main Export ───────────────────────────────────────────────────────────────

export const VoucherModal: React.FC<VoucherModalProps> = ({
  isOpen,
  onClose,
  editingVoucherId,
  voucherForm,
  setVoucherForm,
  submitting,
  onSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingVoucherId ? 'Edit Konfigurasi Voucher' : 'Buat Voucher Kampanye Baru'}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <VoucherInputField
          label="Kode Voucher"
          required
          placeholder="e.g. STRT50 / FLASHDEAL"
          value={voucherForm.code}
          onChange={(val) => setVoucherForm({ ...voucherForm, code: val })}
          uppercase
        />

        <VoucherInputField
          label="Deskripsi Kampanye"
          required
          placeholder="e.g. Diskon Spesial Gajian Akhir Tahun"
          value={voucherForm.desc}
          onChange={(val) => setVoucherForm({ ...voucherForm, desc: val })}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Tipe Diskon</label>
            <select
              value={voucherForm.type}
              onChange={(e) => setVoucherForm({ ...voucherForm, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
            >
              <option value="Persentase (%)">Persentase (%)</option>
              <option value="Nominal Tetap">Nominal Tetap (Rp)</option>
              <option value="Ongkir Gratis">Ongkir Gratis</option>
            </select>
          </div>

          <VoucherInputField
            label="Nilai Potongan"
            required
            placeholder="e.g. 20% (Max 200rb) / Rp 50.000"
            value={voucherForm.discount}
            onChange={(val) => setVoucherForm({ ...voucherForm, discount: val })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <VoucherInputField
            label="Kuota Pemakaian"
            type="number"
            min="1"
            placeholder="Kosongkan = Tak Terbatas"
            value={voucherForm.quota}
            onChange={(val) => setVoucherForm({ ...voucherForm, quota: val })}
          />

          <VoucherInputField
            label="Periode Aktif"
            placeholder="e.g. 1 Des - 31 Des 2026 / Always On"
            value={voucherForm.period}
            onChange={(val) => setVoucherForm({ ...voucherForm, period: val })}
          />
        </div>

        <Button
          type="submit"
          variant="blue"
          size="lg"
          fullWidth
          disabled={submitting}
          className="mt-2"
        >
          {submitting
            ? 'Menyimpan...'
            : editingVoucherId
            ? 'Simpan Perubahan Voucher'
            : 'Simpan Voucher Baru'}
        </Button>
      </form>
    </Modal>
  );
};
