import React from 'react';
import { DollarSign, Ticket, Truck, Coins, ArrowUpRight, ReceiptText } from 'lucide-react';
import { AdminOrderStatusBadge } from './AdminOrderStatusBadge';

interface AdminOrderFinanceTableProps {
  orders: any[];
  page: number;
  limit: number;
  onOpenFinanceModal: (order: any) => void;
}

export const AdminOrderFinanceTable: React.FC<AdminOrderFinanceTableProps> = ({
  orders,
  page,
  limit,
  onOpenFinanceModal,
}) => {
  // Hitung ringkasan metrik finansial dari orders yang sedang dimuat
  const totals = orders.reduce(
    (acc, o) => {
      const itemsList = Array.isArray(o.items) ? o.items : [];
      const itemsSubtotal = itemsList.reduce(
        (sum: number, it: any) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
        0
      );
      const shippingCost = Number(o.shipping_cost || 0);
      const grossAmount = itemsSubtotal + shippingCost;
      const netPaid = Number(o.total_amount || 0);
      const discountVal = Number(o.discount_amount || 0);
      const pointsVal = Number(o.points_discount || 0);
      const promoExpense = discountVal + pointsVal > 0 ? discountVal + pointsVal : Math.max(0, grossAmount - netPaid);
      const isSubsidized = Boolean(o.shipping_voucher_code);
      const courierObligation = shippingCost;
      const storeNet = Math.max(0, netPaid - courierObligation);

      return {
        grossSales: acc.grossSales + grossAmount,
        promoExpense: acc.promoExpense + promoExpense,
        cashInflow: acc.cashInflow + netPaid,
        courierTotal: acc.courierTotal + courierObligation,
        netRevenue: acc.netRevenue + storeNet,
      };
    },
    { grossSales: 0, promoExpense: 0, cashInflow: 0, courierTotal: 0, netRevenue: 0 }
  );

  return (
    <div className="space-y-6">
      {/* 5 Ringkasan Finansial Utama */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* 1. Omzet Kotor */}
        <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
          <span className="text-[11px] font-bold font-label uppercase text-gray-500 block">
            Nilai Pesanan Kotor
          </span>
          <span className="text-base font-black font-headline text-gray-900 mt-1 block">
            Rp {totals.grossSales.toLocaleString('id-ID')}
          </span>
          <span className="text-[10px] text-gray-400">Katalog Produk + Ongkir</span>
        </div>

        {/* 2. Beban Promo Toko */}
        <div className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-100">
          <span className="text-[11px] font-bold font-label uppercase text-rose-700 block">
            Beban Promo & Poin
          </span>
          <span className="text-base font-black font-headline text-rose-700 mt-1 block">
            -Rp {totals.promoExpense.toLocaleString('id-ID')}
          </span>
          <span className="text-[10px] text-rose-500">Diskon Toko & Subsidi</span>
        </div>

        {/* 3. Kas Masuk */}
        <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-100">
          <span className="text-[11px] font-bold font-label uppercase text-sky-700 block">
            Kas Masuk (Pembeli)
          </span>
          <span className="text-base font-black font-headline text-sky-900 mt-1 block">
            Rp {totals.cashInflow.toLocaleString('id-ID')}
          </span>
          <span className="text-[10px] text-sky-600">Total Ditransfer Pembeli</span>
        </div>

        {/* 4. Setoran Kurir */}
        <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100">
          <span className="text-[11px] font-bold font-label uppercase text-amber-700 block">
            Kewajiban Kurir (JNE)
          </span>
          <span className="text-base font-black font-headline text-amber-900 mt-1 block">
            Rp {totals.courierTotal.toLocaleString('id-ID')}
          </span>
          <span className="text-[10px] text-amber-700">Wajib Disetor ke Kurir</span>
        </div>

        {/* 5. Bersih Toko */}
        <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 col-span-2 lg:col-span-1">
          <span className="text-[11px] font-bold font-label uppercase text-emerald-700 block">
            Bersih Produk Toko
          </span>
          <span className="text-base font-black font-headline text-emerald-800 mt-1 block">
            Rp {totals.netRevenue.toLocaleString('id-ID')}
          </span>
          <span className="text-[10px] text-emerald-600">Setelah Sisih Ongkir</span>
        </div>
      </div>

      {/* Tabel Finansial Terperinci */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="w-full text-left text-xs font-body border-collapse">
          <thead>
            <tr className="bg-gray-50/90 text-gray-500 font-label font-bold border-b border-gray-200">
              <th className="py-3.5 px-3 text-center whitespace-nowrap w-12">NO</th>
              <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">NO. ORDER & TANGGAL</th>
              <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">PELANGGAN</th>
              <th className="py-3.5 px-3 text-right whitespace-nowrap border-l border-gray-200/80">HARGA ASLI</th>
              <th className="py-3.5 px-3 text-right whitespace-nowrap border-l border-gray-200/80">ONGKIR</th>
              <th className="py-3.5 px-3 text-right whitespace-nowrap border-l border-gray-200/80">DISKON TOKO</th>
              <th className="py-3.5 px-3 text-right whitespace-nowrap border-l border-gray-200/80">SUBSIDI ONGKIR</th>
              <th className="py-3.5 px-3 text-right whitespace-nowrap border-l border-gray-200/80">POIN</th>
              <th className="py-3.5 px-4 text-right whitespace-nowrap border-l border-gray-200/80 bg-sky-50/40">DIBAYAR PEMBELI</th>
              <th className="py-3.5 px-4 text-right whitespace-nowrap border-l border-gray-200/80 bg-amber-50/40">SETOR KURIR</th>
              <th className="py-3.5 px-4 text-right whitespace-nowrap border-l border-gray-200/80 bg-emerald-50/40">BERSIH TOKO</th>
              <th className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-200/80">STATUS</th>
              <th className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-200/80">AKSI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {orders.map((order, idx) => {
              const itemsList = Array.isArray(order.items) ? order.items : [];
              const itemsSubtotal = itemsList.reduce(
                (sum: number, it: any) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
                0
              );
              const shippingFee = Number(order.shipping_cost || 0);
              const netPaid = Number(order.total_amount || 0);
              const discountVal = Number(order.discount_amount || 0);
              const pointsVal = Number(order.points_discount || 0);
              const isSubsidized = Boolean(order.shipping_voucher_code);
              const courierObligation = shippingFee;
              const storeNet = Math.max(0, netPaid - courierObligation);

              const dateStr = order.created_at
                ? new Date(order.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-';

              return (
                <tr key={order.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3 px-3 text-center font-bold text-gray-400 font-mono text-xs">
                    {(page - 1) * limit + idx + 1}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap border-l border-gray-100">
                    <span className="font-extrabold text-gray-900 font-mono block">
                      {order.order_number || `#${order.id}`}
                    </span>
                    <span className="text-[10px] text-gray-400">{dateStr}</span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap border-l border-gray-100">
                    <span className="font-bold text-gray-900 block">{order.customer_name || 'Pelanggan'}</span>
                    <span className="text-[10px] text-gray-400">{order.city || 'Indonesia'}</span>
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap border-l border-gray-100 font-mono">
                    Rp {itemsSubtotal.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap border-l border-gray-100 font-mono text-gray-600">
                    Rp {shippingFee.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap border-l border-gray-100 font-mono">
                    {discountVal > 0 ? (
                      <span className="text-rose-600 font-semibold">
                        -Rp {discountVal.toLocaleString('id-ID')}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap border-l border-gray-100 font-mono">
                    {isSubsidized ? (
                      <span className="text-emerald-600 font-semibold">
                        -Rp {shippingFee.toLocaleString('id-ID')}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap border-l border-gray-100 font-mono">
                    {pointsVal > 0 ? (
                      <span className="text-amber-600 font-semibold">
                        -Rp {pointsVal.toLocaleString('id-ID')}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap border-l border-gray-100 font-black font-headline text-gray-900 bg-sky-50/20">
                    Rp {netPaid.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap border-l border-gray-100 font-bold font-mono text-amber-700 bg-amber-50/20">
                    Rp {courierObligation.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap border-l border-gray-100 font-black font-headline text-emerald-700 bg-emerald-50/20">
                    Rp {storeNet.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 text-center whitespace-nowrap border-l border-gray-100">
                    <AdminOrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3 px-3 text-center whitespace-nowrap border-l border-gray-100">
                    <button
                      type="button"
                      onClick={() => onOpenFinanceModal(order)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition flex items-center gap-1 mx-auto cursor-pointer"
                      title="Lihat Invoice & Rekap Lengkap"
                    >
                      <ReceiptText size={12} />
                      <span>Invoice</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrderFinanceTable;
