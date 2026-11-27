import React from 'react';
import Modal from '../../../shared/components/Modal';
import { Button } from '../../../shared';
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

        <Button
          type="submit"
          variant="blue"
          size="lg"
          fullWidth
          isLoading={submitting}
          loadingText="Menyimpan..."
          className="mt-2"
        >
          Simpan Update Resi
        </Button>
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
  const items = Array.isArray(order?.items) ? order.items : [];
  const subtotalProducts = items.reduce(
    (sum: number, it: any) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
    0
  );
  const shippingFee = Number(order?.shipping_cost || 0);
  const netPaid = Number(order?.total_amount || 0);
  const isShippingSubsidized = Boolean(order?.shipping_voucher_code);
  const netStoreRevenue = Math.max(0, netPaid - (isShippingSubsidized ? shippingFee : 0));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Ubah Status Pesanan - ${order?.order_number || order?.id}`}
    >
      <div className="space-y-4 font-body">
        {/* Ringkasan Finansial Singkat */}
        {order && (
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-gray-500 font-medium">Uang Masuk dari Pembeli:</span>
              <span className="font-black text-gray-900 font-headline">Rp {netPaid.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-amber-700">
              <span>Kewajiban Setor Kurir ({order.courier_name || 'JNE'}):</span>
              <span className="font-bold">
                Rp {shippingFee.toLocaleString('id-ID')} {isShippingSubsidized ? '(Subsidi Toko)' : ''}
              </span>
            </div>
            <div className="flex justify-between text-emerald-700 font-medium border-t border-gray-200/80 pt-1">
              <span>Hak Bersih Toko (Net Revenue):</span>
              <span className="font-bold font-headline">Rp {netStoreRevenue.toLocaleString('id-ID')}</span>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Pilih Status Baru</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
            >
              <option value="pending">pending (Menunggu Pembayaran)</option>
              <option value="paid">paid (Pembayaran Diterima / Terverifikasi)</option>
              <option value="packing">packing (Sedang Dikemas / Gudang)</option>
              <option value="shipped">shipped (Sedang Dikirim)</option>
              <option value="completed">completed (Pesanan Selesai)</option>
              <option value="cancel">cancel (Batalkan Pesanan & Kembalikan Stok)</option>
            </select>
          </div>

          <p className="text-[11px] text-gray-500">
            *Catatan: Mengubah status ke <strong>cancel</strong> akan secara otomatis mengembalikan stok produk serta me-refund koin/poin member pembeli.
          </p>

          <Button
            type="submit"
            variant="blue"
            size="lg"
            fullWidth
            isLoading={submitting}
            loadingText="Memperbarui..."
            className="mt-2"
          >
            Perbarui Status Pesanan
          </Button>
        </form>
      </div>
    </Modal>
  );
};

export interface AdminOrderFinanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
}

export const AdminOrderFinanceModal: React.FC<AdminOrderFinanceModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];
  const subtotalProducts = items.reduce(
    (sum: number, it: any) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
    0
  );
  const shippingCost = Number(order.shipping_cost || 0);
  const originalGrossTotal = subtotalProducts + shippingCost;
  const netPaidAmount = Number(order.total_amount || 0);
  const discountAmount = Number(order.discount_amount || 0);
  const pointsDiscount = Number(order.points_discount || 0);
  const totalDiscount =
    discountAmount + pointsDiscount > 0
      ? discountAmount + pointsDiscount
      : Math.max(0, originalGrossTotal - netPaidAmount);

  const courierObligation = shippingCost;
  const isShippingSubsidized = Boolean(order.shipping_voucher_code);
  const netStoreRevenue = Math.max(0, netPaidAmount - courierObligation);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Rincian Keuangan & Rekap Setoran - ${order.order_number || `#${order.id}`}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4 font-body text-xs">
        {/* Ringkasan Kartu Atas */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-100">
            <span className="text-[11px] font-bold text-sky-700 block uppercase font-label">
              Total Diterima (Dari Pembeli)
            </span>
            <span className="text-lg font-black font-headline text-gray-900 mt-0.5 block">
              Rp {netPaidAmount.toLocaleString('id-ID')}
            </span>
            <span className="text-[10px] text-gray-500">
              Uang masuk via Midtrans / Pembayaran
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
            <span className="text-[11px] font-bold text-amber-700 block uppercase font-label">
              Wajib Setor Kurir ({order.courier_name || 'JNE'})
            </span>
            <span className="text-lg font-black font-headline text-amber-900 mt-0.5 block">
              Rp {courierObligation.toLocaleString('id-ID')}
            </span>
            <span className="text-[10px] text-amber-700 font-semibold block">
              {isShippingSubsidized ? '⚠️ Wajib disetor (Subsidi Toko)' : 'Sudah ditanggung pembeli'}
            </span>
          </div>
        </div>

        {/* 1. Tagihan Pembeli (Inflow) */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
          <h4 className="font-bold font-headline uppercase text-[11px] tracking-wider text-gray-500 border-b border-gray-100 pb-2">
            1. Perhitungan Tagihan Pembeli (Gross Inflow)
          </h4>

          <div className="flex justify-between text-gray-600">
            <span>Subtotal Produk (Harga Asli Katalog)</span>
            <span className="font-semibold text-gray-900">
              Rp {subtotalProducts.toLocaleString('id-ID')}
            </span>
          </div>

          <div className="flex justify-between text-gray-600">
            <span>Biaya Pengiriman ({order.courier_name || 'Kurir'})</span>
            <span className="font-semibold text-gray-900">
              Rp {shippingCost.toLocaleString('id-ID')}
            </span>
          </div>

          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600 font-medium">
              <span>Potongan Voucher Belanja {order.voucher_code ? `(${order.voucher_code})` : ''}</span>
              <span>-Rp {discountAmount.toLocaleString('id-ID')}</span>
            </div>
          )}

          {isShippingSubsidized && (
            <div className="flex justify-between text-emerald-600 font-medium">
              <span>Voucher Subsidi Ongkir ({order.shipping_voucher_code})</span>
              <span>-Rp {shippingCost.toLocaleString('id-ID')}</span>
            </div>
          )}

          {pointsDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 font-medium">
              <span>Potongan Poin Member ({order.points_used || 0} Pts)</span>
              <span>-Rp {pointsDiscount.toLocaleString('id-ID')}</span>
            </div>
          )}

          <div className="border-t border-gray-100 pt-2 flex justify-between items-center text-sm font-bold">
            <span className="text-gray-900">Total Ditransfer Pembeli</span>
            <span className="text-sky-600 font-headline font-black text-base">
              Rp {netPaidAmount.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* 2. Rekonsiliasi Toko & Alokasi Kas Keluar */}
        <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200/80 space-y-2">
          <h4 className="font-bold font-headline uppercase text-[11px] tracking-wider text-emerald-800 border-b border-emerald-100 pb-2">
            2. Rekonsiliasi Kas Toko & Beban Biaya
          </h4>

          <div className="flex justify-between text-gray-700">
            <span>Uang Bersih Masuk Kasir/Rekening Toko</span>
            <span className="font-bold text-gray-900">Rp {netPaidAmount.toLocaleString('id-ID')}</span>
          </div>

          <div className="flex justify-between text-amber-700 font-medium">
            <span>Biaya Logistik ke Kurir {isShippingSubsidized ? '(Disisihkan Kas Toko)' : '(Diteruskan ke Kurir)'}</span>
            <span className="font-bold">-Rp {courierObligation.toLocaleString('id-ID')}</span>
          </div>

          {totalDiscount > 0 && (
            <div className="flex justify-between text-gray-500 text-[11px]">
              <span>Beban Promosi Toko (Marketing Expense)</span>
              <span>Rp {totalDiscount.toLocaleString('id-ID')}</span>
            </div>
          )}

          <div className="border-t border-emerald-200/80 pt-2 flex justify-between items-center text-sm font-bold">
            <span className="text-emerald-900">Hak Bersih Produk Toko (Net Revenue)</span>
            <span className="text-emerald-700 font-headline font-black text-base">
              Rp {netStoreRevenue.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-gray-400 italic">
          *Catatan Finance: Ongkir kurir dipotong otomatis jika menggunakan saldo deposit Biteship, atau diserahkan secara tunai saat drop-off paket ke agen.
        </p>

        <Button variant="black" fullWidth onClick={onClose}>
          Tutup Rincian Keuangan
        </Button>
      </div>
    </Modal>
  );
};
