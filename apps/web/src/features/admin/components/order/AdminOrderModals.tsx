import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import Modal from '@/components/ui/modal';
import { Button } from '@/components/ui';
import {
  AdminOrderShippingModalProps,
  AdminOrderStatusModalProps,
  FinanceRowProps,
  FinanceCardProps,
  AdminOrderFinanceModalProps,
} from '@/types';

// ─── Custom Styled Select ─────────────────────────────────────────────────────

interface SelectOption {
  value: string;
  label: string;
}

const CustomSelect: React.FC<{
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}> = ({ value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-slate-600 rounded-xl text-sm bg-white dark:bg-[#131b2b] text-gray-900 dark:text-slate-100 font-label flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all cursor-pointer text-left"
      >
        <span className="truncate">{selectedOption?.label || value}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-xl overflow-hidden py-1">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-xs font-label flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check size={14} className="shrink-0 text-white" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Shared Sub-components ────────────────────────────────────────────────────

const FinanceRow: React.FC<FinanceRowProps> = ({ label, value, className = '' }) => (
  <div className={`flex justify-between ${className}`}>
    <span>{label}</span>
    <span className="font-bold">{value}</span>
  </div>
);

const FinanceCard: React.FC<FinanceCardProps> = ({ label, amount, note, colorClass }) => (
  <div className={`p-3.5 rounded-xl border ${colorClass}`}>
    <span className="text-[11px] font-bold block uppercase font-label">{label}</span>
    <span className="text-lg font-black font-headline text-gray-900 mt-0.5 block">{amount}</span>
    <span className="text-[10px]">{note}</span>
  </div>
);

// ─── AdminOrderShippingModal ───────────────────────────────────────────────────

export const AdminOrderShippingModal: React.FC<AdminOrderShippingModalProps> = ({
  isOpen,
  onClose,
  order,
  form,
  setForm,
  submitting,
  onSubmit,
}) => (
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
        <CustomSelect
          value={form.shipping_status}
          onChange={(val) => setForm({ ...form, shipping_status: val })}
          options={[
            { value: 'PROCESSING', label: 'PROCESSING (Sedang Diproses)' },
            { value: 'SHIPPED', label: 'SHIPPED (Dalam Pengiriman)' },
            { value: 'DELIVERED', label: 'DELIVERED (Telah Diterima)' },
          ]}
        />
      </div>
      <Button type="submit" variant="blue" size="lg" fullWidth isLoading={submitting} loadingText="Menyimpan..." className="mt-2">
        Simpan Update Resi
      </Button>
    </form>
  </Modal>
);

// ─── AdminOrderStatusModal ─────────────────────────────────────────────────────

const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'pending (Menunggu Pembayaran)' },
  { value: 'paid', label: 'paid (Pembayaran Diterima / Terverifikasi)' },
  { value: 'packing', label: 'packing (Sedang Dikemas / Gudang)' },
  { value: 'shipped', label: 'shipped (Sedang Dikirim)' },
  { value: 'completed', label: 'completed (Pesanan Selesai)' },
  { value: 'cancel', label: 'cancel (Batalkan Pesanan & Kembalikan Stok)' },
];

export const AdminOrderStatusModal: React.FC<AdminOrderStatusModalProps> = ({
  isOpen,
  onClose,
  order,
  status,
  setStatus,
  submitting,
  onSubmit,
}) => {
  const shippingFee = Number(order?.shipping_cost || 0);
  const netPaid = Number(order?.total_amount || 0);
  const isShippingSubsidized = Boolean(order?.shipping_voucher_code);
  const netStoreRevenue = Math.max(0, netPaid - (isShippingSubsidized ? shippingFee : 0));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Ubah Status Pesanan - ${order?.order_number || order?.id}`}>
      <div className="space-y-4 font-body">
        {order && (
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1.5">
            <FinanceRow
              label="Uang Masuk dari Pembeli:"
              value={`Rp ${netPaid.toLocaleString('id-ID')}`}
              className="justify-between"
            />
            <FinanceRow
              label={`Kewajiban Setor Kurir (${order.courier_name || 'JNE'}):`}
              value={`Rp ${shippingFee.toLocaleString('id-ID')} ${isShippingSubsidized ? '(Subsidi Toko)' : ''}`}
              className="justify-between text-amber-700"
            />
            <FinanceRow
              label="Hak Bersih Toko (Net Revenue):"
              value={`Rp ${netStoreRevenue.toLocaleString('id-ID')}`}
              className="justify-between text-emerald-700 font-medium border-t border-gray-200/80 pt-1"
            />
          </div>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Pilih Status Baru</label>
            <CustomSelect
              value={status}
              onChange={(val) => setStatus(val)}
              options={ORDER_STATUS_OPTIONS}
            />
          </div>
          <p className="text-[11px] text-gray-500">
            *Catatan: Mengubah status ke <strong>cancel</strong> akan secara otomatis mengembalikan stok produk serta me-refund koin/poin member pembeli.
          </p>
          <Button type="submit" variant="blue" size="lg" fullWidth isLoading={submitting} loadingText="Memperbarui..." className="mt-2">
            Perbarui Status Pesanan
          </Button>
        </form>
      </div>
    </Modal>
  );
};

// ─── AdminOrderFinanceModal ────────────────────────────────────────────────────

export type { AdminOrderFinanceModalProps };

export const AdminOrderFinanceModal: React.FC<AdminOrderFinanceModalProps> = ({ isOpen, onClose, order }) => {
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
  const isShippingSubsidized = Boolean(order.shipping_voucher_code);
  const netStoreRevenue = Math.max(0, netPaidAmount - shippingCost);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Rincian Keuangan & Rekap Setoran - ${order.order_number || `#${order.id}`}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4 font-body text-xs">
        {/* Top Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <FinanceCard
            label="Total Diterima (Dari Pembeli)"
            amount={`Rp ${netPaidAmount.toLocaleString('id-ID')}`}
            note="Uang masuk via Midtrans / Pembayaran"
            colorClass="bg-gray-50 border-gray-200 text-gray-500"
          />
          <FinanceCard
            label={`Wajib Setor Kurir (${order.courier_name || 'JNE'})`}
            amount={`Rp ${shippingCost.toLocaleString('id-ID')}`}
            note={isShippingSubsidized ? 'Wajib disetor (Subsidi Toko)' : 'Sudah ditanggung pembeli'}
            colorClass="bg-gray-50 border-gray-200 text-gray-500"
          />
        </div>

        {/* 1. Buyer Invoice */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
          <h4 className="font-bold font-headline uppercase text-[11px] tracking-wider text-gray-500 border-b border-gray-100 pb-2">
            1. Perhitungan Tagihan Pembeli (Gross Inflow)
          </h4>
          <FinanceRow label="Subtotal Produk (Harga Asli Katalog)" value={`Rp ${subtotalProducts.toLocaleString('id-ID')}`} className="text-gray-600" />
          <FinanceRow label={`Biaya Pengiriman (${order.courier_name || 'Kurir'})`} value={`Rp ${shippingCost.toLocaleString('id-ID')}`} className="text-gray-600" />
          {discountAmount > 0 && (
            <FinanceRow
              label={`Potongan Voucher Belanja ${order.voucher_code ? `(${order.voucher_code})` : ''}`}
              value={`-Rp ${discountAmount.toLocaleString('id-ID')}`}
              className="text-emerald-600 font-medium"
            />
          )}
          {isShippingSubsidized && (
            <FinanceRow
              label={`Voucher Subsidi Ongkir (${order.shipping_voucher_code})`}
              value={`-Rp ${shippingCost.toLocaleString('id-ID')}`}
              className="text-emerald-600 font-medium"
            />
          )}
          {pointsDiscount > 0 && (
            <FinanceRow
              label={`Potongan Poin Member (${order.points_used || 0} Pts)`}
              value={`-Rp ${pointsDiscount.toLocaleString('id-ID')}`}
              className="text-emerald-600 font-medium"
            />
          )}
          <div className="border-t border-gray-100 pt-2 flex justify-between items-center text-sm font-bold">
            <span className="text-gray-900">Total Ditransfer Pembeli</span>
            <span className="text-sky-600 font-headline font-black text-base">
              Rp {netPaidAmount.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* 2. Store Reconciliation */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
          <h4 className="font-bold font-headline uppercase text-[11px] tracking-wider text-gray-500 border-b border-gray-100 pb-2">
            2. Rekonsiliasi Kas Toko & Beban Biaya
          </h4>
          <FinanceRow label="Uang Bersih Masuk Kasir/Rekening Toko" value={`Rp ${netPaidAmount.toLocaleString('id-ID')}`} className="text-gray-700" />
          <FinanceRow
            label={`Biaya Logistik ke Kurir ${isShippingSubsidized ? '(Disisihkan Kas Toko)' : '(Diteruskan ke Kurir)'}`}
            value={`-Rp ${shippingCost.toLocaleString('id-ID')}`}
            className="text-amber-500 font-medium"
          />
          {totalDiscount > 0 && (
            <FinanceRow
              label="Beban Promosi Toko (Marketing Expense)"
              value={`Rp ${totalDiscount.toLocaleString('id-ID')}`}
              className="text-gray-500 text-[11px]"
            />
          )}
          <div className="border-t border-gray-100 pt-2 flex justify-between items-center text-sm font-bold">
            <span className="text-gray-900">Hak Bersih Produk Toko (Net Revenue)</span>
            <span className="text-emerald-500 font-headline font-black text-base">
              Rp {netStoreRevenue.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-gray-400 italic">
          *Catatan Finance: Ongkir kurir dipotong otomatis jika menggunakan saldo deposit Biteship, atau diserahkan secara tunai saat drop-off paket ke agen.
        </p>
        <Button variant="primary" fullWidth onClick={onClose}>
          Tutup Rincian Keuangan
        </Button>
      </div>
    </Modal>
  );
};
