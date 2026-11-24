import React from 'react';
import Modal from '../../../shared/components/Modal';
import {
  AdminOrderShippingModalProps,
  AdminOrderStatusModalProps,
} from '../../../types';

export const AdminOrderShippingModal: React.FC<AdminOrderShippingModalProps> = ({
  isOpen,
  onClose,
  order,
  form,
  setForm,
  submitting,
  onSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Update Resi Pengiriman - ${order?.order_number || order?.id}`}
    >
      <form onSubmit={onSubmit} className="space-y-4 font-body">
        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kurir Pengiriman</label>
          <input
            type="text"
            required
            placeholder="JNE / J&T / Sicepat / SiCepat / Pos Indonesia"
            value={form.courier}
            onChange={(e) => setForm({ ...form, courier: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">Nomor Resi (Tracking Number)</label>
          <input
            type="text"
            required
            placeholder="e.g. JNE1234567890"
            value={form.tracking_number}
            onChange={(e) => setForm({ ...form, tracking_number: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">Status Pengiriman</label>
          <select
            value={form.shipping_status}
            onChange={(e) => setForm({ ...form, shipping_status: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
          >
            <option value="PROCESSING">PROCESSING (Sedang Diproses)</option>
            <option value="SHIPPED">SHIPPED (Dalam Pengiriman)</option>
            <option value="DELIVERED">DELIVERED (Telah Diterima)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-black text-white font-label font-bold rounded-xl text-sm hover:bg-gray-800 transition-colors mt-2 cursor-pointer"
        >
          {submitting ? 'Menyimpan...' : 'Simpan Update Resi'}
        </button>
      </form>
    </Modal>
  );
};

export const AdminOrderStatusModal: React.FC<AdminOrderStatusModalProps> = ({
  isOpen,
  onClose,
  order,
  status,
  setStatus,
  submitting,
  onSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Ubah Status Pesanan - ${order?.order_number || order?.id}`}
    >
      <form onSubmit={onSubmit} className="space-y-4 font-body">
        <div>
          <label className="block text-xs font-label font-bold text-gray-700 mb-1">Pilih Status Baru</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
          >
            <option value="pending">pending (Menunggu Pembayaran)</option>
            <option value="paid">paid (Pembayaran Diterima / Terverifikasi)</option>
            <option value="shipped">shipped (Sedang Dikirim)</option>
            <option value="completed">completed (Pesanan Selesai)</option>
            <option value="cancel">cancel (Batalkan Pesanan & Kembalikan Stok)</option>
          </select>
        </div>

        <p className="text-[11px] text-gray-500">
          *Catatan: Mengubah status ke <strong>cancel</strong> akan secara otomatis mengembalikan kuantitas stok varian produk ke katalog.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-black text-white font-label font-bold rounded-xl text-sm hover:bg-gray-800 transition-colors mt-2 cursor-pointer"
        >
          {submitting ? 'Memperbarui...' : 'Perbarui Status Pesanan'}
        </button>
      </form>
    </Modal>
  );
};
