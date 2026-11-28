import React from 'react';
import { ReceiptText } from 'lucide-react';
import { ADMIN_FINANCE_TABLE_COLUMNS } from '../../constants';
import { AdminOrderStatusBadge } from './AdminOrderStatusBadge';

interface FinanceTotals {
  grossSales: number;
  promoExpense: number;
  cashInflow: number;
  courierTotal: number;
  netRevenue: number;
}

const AdminOrderFinanceSummary: React.FC<{ totals: FinanceTotals }> = ({ totals }) => {
  const cards = [
    {
      title: 'Nilai Pesanan Kotor',
      amount: `Rp ${totals.grossSales.toLocaleString('id-ID')}`,
      subtitle: 'Katalog Produk + Ongkir',
      bg: 'bg-gray-50 border-gray-200/80',
      titleColor: 'text-gray-500',
      amountColor: 'text-gray-900',
      subColor: 'text-gray-400',
    },
    {
      title: 'Beban Promo & Poin',
      amount: `-Rp ${totals.promoExpense.toLocaleString('id-ID')}`,
      subtitle: 'Diskon Toko & Subsidi',
      bg: 'bg-rose-50/60 border-rose-100',
      titleColor: 'text-rose-700',
      amountColor: 'text-rose-700',
      subColor: 'text-rose-500',
    },
    {
      title: 'Kas Masuk (Pembeli)',
      amount: `Rp ${totals.cashInflow.toLocaleString('id-ID')}`,
      subtitle: 'Total Ditransfer Pembeli',
      bg: 'bg-sky-50/60 border-sky-100',
      titleColor: 'text-sky-700',
      amountColor: 'text-sky-900',
      subColor: 'text-sky-600',
    },
    {
      title: 'Kewajiban Kurir (JNE)',
      amount: `Rp ${totals.courierTotal.toLocaleString('id-ID')}`,
      subtitle: 'Wajib Disetor ke Kurir',
      bg: 'bg-amber-50/60 border-amber-100',
      titleColor: 'text-amber-700',
      amountColor: 'text-amber-900',
      subColor: 'text-amber-700',
    },
    {
      title: 'Bersih Produk Toko',
      amount: `Rp ${totals.netRevenue.toLocaleString('id-ID')}`,
      subtitle: 'Setelah Sisih Ongkir',
      bg: 'bg-emerald-50/60 border-emerald-100 col-span-2 lg:col-span-1',
      titleColor: 'text-emerald-700',
      amountColor: 'text-emerald-800',
      subColor: 'text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card, idx) => (
        <div key={idx} className={`p-3.5 rounded-2xl border ${card.bg}`}>
          <span className={`text-[11px] font-bold font-label uppercase ${card.titleColor} block`}>
            {card.title}
          </span>
          <span className={`text-base font-black font-headline ${card.amountColor} mt-1 block`}>
            {card.amount}
          </span>
          <span className={`text-[10px] ${card.subColor}`}>{card.subtitle}</span>
        </div>
      ))}
    </div>
  );
};

interface AdminOrderFinanceRowProps {
  order: any;
  rowNumber: number;
  onOpenFinanceModal: (order: any) => void;
}

const AdminOrderFinanceRow: React.FC<AdminOrderFinanceRowProps> = ({
  order,
  rowNumber,
  onOpenFinanceModal,
}) => {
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
    <tr className="hover:bg-gray-50/60 transition-colors">
      <td className="py-3 px-3 text-center font-bold text-gray-400 font-mono text-xs">
        {rowNumber}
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
};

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
      <AdminOrderFinanceSummary totals={totals} />

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <table className="w-full text-left text-xs font-body border-collapse">
          <thead>
            <tr className="bg-gray-50/90 text-gray-500 font-label font-bold border-b border-gray-200">
              {ADMIN_FINANCE_TABLE_COLUMNS.map((col, idx) => (
                <th
                  key={idx}
                  className={`py-3.5 px-3 whitespace-nowrap ${
                    col.align === 'center'
                      ? 'text-center'
                      : col.align === 'right'
                      ? 'text-right'
                      : 'text-left'
                  } ${col.className || ''}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {orders.map((order, idx) => (
              <AdminOrderFinanceRow
                key={order.id}
                order={order}
                rowNumber={(page - 1) * limit + idx + 1}
                onOpenFinanceModal={onOpenFinanceModal}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrderFinanceTable;
