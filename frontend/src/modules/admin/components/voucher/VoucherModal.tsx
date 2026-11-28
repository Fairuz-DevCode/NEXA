import React from 'react';
import Modal from '../../../../shared/components/Modal';
import { Button } from '../../../../shared';

interface VoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingVoucherId: number | null;
  voucherForm: {
    code: string;
    desc: string;
    type: string;
    discount: string;
    quota: string;
    period: string;
  };
  setVoucherForm: React.Dispatch<React.SetStateAction<any>>;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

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
        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kode Voucher</label>
          <input
            type="text"
            required
            placeholder="e.g. STRT50 / FLASHDEAL"
            value={voucherForm.code}
            onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value.toUpperCase() })}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-mono font-bold uppercase focus:ring-1 focus:ring-black outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">Deskripsi Kampanye</label>
          <input
            type="text"
            required
            placeholder="e.g. Diskon Spesial Gajian Akhir Tahun"
            value={voucherForm.desc}
            onChange={(e) => setVoucherForm({ ...voucherForm, desc: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
          />
        </div>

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

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Nilai Potongan</label>
            <input
              type="text"
              required
              placeholder="e.g. 20% (Max 200rb) / Rp 50.000"
              value={voucherForm.discount}
              onChange={(e) => setVoucherForm({ ...voucherForm, discount: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kuota Pemakaian</label>
            <input
              type="number"
              min="1"
              placeholder="Kosongkan = Tak Terbatas"
              value={voucherForm.quota}
              onChange={(e) => setVoucherForm({ ...voucherForm, quota: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Periode Aktif</label>
            <input
              type="text"
              placeholder="e.g. 1 Des - 31 Des 2026 / Always On"
              value={voucherForm.period}
              onChange={(e) => setVoucherForm({ ...voucherForm, period: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>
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
