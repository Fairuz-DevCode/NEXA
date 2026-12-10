import React from 'react';
import { Edit3, Printer, CheckCircle2, XCircle, Truck } from 'lucide-react';
import { AdminOrderStatusBadge } from './AdminOrderStatusBadge';
import api from '@/lib/api';
import {
  AdminOrderTableRowProps,
  OrderItemCellProps,
  QuickActionApproveProps,
  QuickActionCancelProps,
} from '@/types';

const handlePrintLabel = async (orderId: number) => {
  try {
    const res = await api.get(`/shippings/order/${orderId}/label`, { responseType: 'text' });
    const printWin = window.open('', '_blank', 'width=480,height=640');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(res.data);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => printWin.print(), 250);
    }
  } catch (err: any) {
    console.error('Gagal mencetak resi:', err);
    let msg = 'Gagal memuat label resi pengiriman dari Biteship.';
    try {
      const parsed = typeof err?.response?.data === 'string' ? JSON.parse(err.response.data) : err?.response?.data;
      if (parsed?.message) msg = parsed.message;
    } catch {
      // ignore parse error
    }
    window.alert(msg);
  }
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const OrderItemCell: React.FC<OrderItemCellProps> = ({ items, isCancelled, mode }) => {
  if (mode === 'name') {
    if (isCancelled) {
      return (
        <div className="py-2.5 px-4 min-h-[40px] flex items-center">
          <span className="font-bold text-rose-600 text-xs">Produk dibatalkan</span>
          {items.length > 0 && (
            <span
              className="text-[11px] text-gray-400 font-normal ml-1.5 truncate max-w-[200px]"
              title={items.map((it: any) => it.product_name).join(', ')}
            >
              ({items.map((it: any) => it.product_name).join(', ')})
            </span>
          )}
        </div>
      );
    }
    if (items.length === 0) {
      return (
        <div className="py-2.5 px-4 min-h-[40px] flex items-center">
          <p className="font-bold text-gray-400 text-xs">Pesanan Produk</p>
        </div>
      );
    }
    return (
      <div className="divide-y divide-gray-100">
        {items.map((item: any, idx: number) => (
          <div key={item.id ?? idx} className="py-2.5 px-4 min-h-[40px] flex items-center">
            <p
              className="font-bold text-gray-900 text-xs leading-snug truncate max-w-[240px]"
              title={item.product_name}
            >
              {item.product_name}
            </p>
          </div>
        ))}
      </div>
    );
  }

  // qty / size columns
  if (isCancelled || items.length === 0) {
    return (
      <div className="py-2.5 px-3 min-h-[40px] flex items-center justify-center">
        <span className="text-gray-400 text-xs">-</span>
      </div>
    );
  }
  return (
    <div className="divide-y divide-gray-100">
      {items.map((item: any, idx: number) => {
        const val = mode === 'qty' ? item.quantity || 1 : item.size || '-';
        return (
          <div key={item.id ?? idx} className="py-2.5 px-3 min-h-[40px] flex items-center justify-center">
            <span className="text-xs font-black font-headline text-gray-900">{val}</span>
          </div>
        );
      })}
    </div>
  );
};

const QuickActionApprove: React.FC<QuickActionApproveProps> = ({ order, isCancelled, onQuickStatusChange }) => {
  const status = order.status?.toLowerCase();
  if (status === 'paid') {
    return (
      <button
        type="button"
        onClick={() => onQuickStatusChange?.(order.id, 'packing')}
        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-emerald-600 text-white hover:bg-emerald-700 transition-all inline-flex items-center gap-1 cursor-pointer shadow-xs"
        title="Setujui pesanan & teruskan ke Packing Gudang"
      >
        <CheckCircle2 size={13} />
        <span>Setujui</span>
      </button>
    );
  }
  if (status === 'packing') {
    return (
      <button
        type="button"
        onClick={() => onQuickStatusChange?.(order.id, 'shipped')}
        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-blue-600 text-white hover:bg-blue-700 transition-all inline-flex items-center gap-1 cursor-pointer shadow-xs"
        title="Tandai pesanan telah dikirim ke kurir (Shipped)"
      >
        <Truck size={13} />
        <span>Kirim</span>
      </button>
    );
  }
  if (!isCancelled && (status === 'shipped' || status === 'completed')) {
    return (
      <button
        type="button"
        onClick={() => handlePrintLabel(order.id)}
        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-slate-700 text-white hover:bg-slate-600 transition-all inline-flex items-center gap-1 cursor-pointer shadow-xs"
        title="Cetak Label Resi Pengiriman"
      >
        <Printer size={13} />
        <span>Cetak Resi</span>
      </button>
    );
  }
  return <span className="text-gray-300 text-xs font-bold">-</span>;
};

const QuickActionCancel: React.FC<QuickActionCancelProps> = ({ order, onQuickStatusChange }) => {
  const status = order.status?.toLowerCase();
  if (status === 'paid') {
    return (
      <button
        type="button"
        onClick={() => {
          if (window.confirm('Batalkan pesanan ini karena stok habis atau kendala gudang? Stok produk & varian akan otomatis dikembalikan ke katalog.')) {
            onQuickStatusChange?.(order.id, 'cancel');
          }
        }}
        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-rose-600 text-white hover:bg-rose-700 transition-all inline-flex items-center gap-1 cursor-pointer shadow-xs"
        title="Batalkan pesanan & pulihkan stok"
      >
        <XCircle size={13} />
        <span>Batalkan</span>
      </button>
    );
  }
  if (status === 'packing') {
    return (
      <button
        type="button"
        onClick={() => handlePrintLabel(order.id)}
        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-slate-700 text-white hover:bg-slate-600 transition-all inline-flex items-center gap-1 cursor-pointer shadow-xs"
        title="Cetak Label Resi Pengiriman"
      >
        <Printer size={13} />
        <span>Cetak Resi</span>
      </button>
    );
  }
  return <span className="text-gray-300 text-xs font-bold">-</span>;
};

// ─── Main Export ───────────────────────────────────────────────────────────────

export const AdminOrderTableRow: React.FC<AdminOrderTableRowProps> = ({
  order,
  rowNumber,
  onOpenStatusModal,
  onOpenFinanceModal,
  onQuickStatusChange,
}) => {
  const dateStr = order.created_at
    ? new Date(order.created_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

  const buyerName = order.customer_name || 'Pelanggan';
  const buyerEmail = order.customer_email || '';
  const location = order.city || order.street_address || 'Indonesia';
  const itemsList = Array.isArray(order.items) ? order.items : [];

  const isCancelled =
    order.status?.toLowerCase() === 'cancel' ||
    order.status?.toLowerCase() === 'cancelled' ||
    order.status?.toLowerCase() === 'dibatalkan';

  const itemsSubtotal = itemsList.reduce(
    (sum: number, it: any) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
    0
  );
  const shippingFee = Number(order.shipping_cost || 0);
  const originalGrossTotal = itemsSubtotal + shippingFee;
  const netPaidAmount = Number(order.total_amount || 0);
  const discountAmount = Number(order.discount_amount || 0);
  const pointsDiscount = Number(order.points_discount || 0);
  const totalSavings =
    discountAmount + pointsDiscount > 0
      ? discountAmount + pointsDiscount
      : Math.max(0, originalGrossTotal - netPaidAmount);
  const hasDiscount = totalSavings > 0;
  const amount = `Rp ${netPaidAmount.toLocaleString('id-ID')}`;

  return (
    <tr className="hover:bg-gray-50/60 transition-colors">
      <td className="py-3.5 px-3 text-center font-bold text-gray-400 font-mono text-xs">
        {rowNumber}
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap border-l border-gray-100">
        <span className="font-extrabold text-gray-900 font-mono">
          {order.order_number || `#${order.id}`}
        </span>
        <p className="text-[11px] text-gray-400">{dateStr}</p>
      </td>
      <td className="py-3.5 px-4 min-w-[150px] border-l border-gray-100">
        <h4 className="font-bold text-gray-900">{buyerName}</h4>
        <p className="text-[11px] text-gray-500">{location}</p>
        {buyerEmail && <p className="text-[10px] text-gray-400">{buyerEmail}</p>}
      </td>
      <td className="p-0 min-w-[200px] align-middle border-l border-gray-100">
        <OrderItemCell items={itemsList} isCancelled={isCancelled} mode="name" />
      </td>
      <td className="p-0 text-center whitespace-nowrap border-l border-gray-100 min-w-[70px] align-middle">
        <OrderItemCell items={itemsList} isCancelled={isCancelled} mode="qty" />
      </td>
      <td className="p-0 text-center whitespace-nowrap border-l border-gray-100 min-w-[70px] align-middle">
        <OrderItemCell items={itemsList} isCancelled={isCancelled} mode="size" />
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap border-l border-gray-100">
        <p className="font-bold text-gray-800">{order.courier_name || 'JNE Regular'}</p>
        <span className="text-[10px] text-gray-500 font-mono">
          {order.tracking_number ? `Resi: ${order.tracking_number}` : 'Belum ada resi'}
        </span>
      </td>
      <td className="py-3.5 px-4 border-l border-gray-100">
        <AdminOrderStatusBadge status={order.status} />
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap border-l border-gray-100 min-w-[130px]">
        <span className="font-black text-gray-900 block text-xs font-headline">{amount}</span>
        {hasDiscount && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] text-gray-400 line-through">
              Rp {originalGrossTotal.toLocaleString('id-ID')}
            </span>
            <span className="text-[9px] font-bold text-white bg-emerald-600 px-1.5 py-0.5 rounded">
              Hemat Rp {totalSavings.toLocaleString('id-ID')}
            </span>
          </div>
        )}
      </td>
      <td className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-100">
        <QuickActionApprove order={order} isCancelled={isCancelled} onQuickStatusChange={onQuickStatusChange} />
      </td>
      <td className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-100">
        <QuickActionCancel order={order} onQuickStatusChange={onQuickStatusChange} />
      </td>
      <td className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-100">
        <button
          type="button"
          onClick={() => onOpenStatusModal(order)}
          className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-gray-100 text-gray-800 hover:bg-gray-200 transition-all inline-flex items-center gap-1 cursor-pointer"
          title="Ubah status pesanan"
        >
          <Edit3 size={13} />
          <span>Status</span>
        </button>
      </td>
    </tr>
  );
};
