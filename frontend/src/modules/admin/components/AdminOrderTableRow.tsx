import React from 'react';
import { Truck, Edit3, Printer } from 'lucide-react';
import { AdminOrderStatusBadge } from './AdminOrderStatusBadge';
import { AdminOrderTableRowProps } from '../../../types';

export const AdminOrderTableRow: React.FC<AdminOrderTableRowProps> = ({
  order,
  onOpenShippingModal,
  onOpenStatusModal,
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
  const firstItem = itemsList[0];
  const itemSummary = firstItem
    ? `${firstItem.quantity}x ${firstItem.product_name} (${firstItem.size})`
    : 'Pesanan Produk';
  const otherItemsCount = itemsList.length > 1 ? ` +${itemsList.length - 1} item lainnya` : '';
  const amount = `Rp ${Number(order.total_amount || 0).toLocaleString('id-ID')}`;

  return (
    <tr className="hover:bg-gray-50/60 transition-colors">
      <td className="py-3.5 px-4">
        <span className="font-extrabold text-gray-900 font-mono">
          {order.order_number || `#${order.id}`}
        </span>
        <p className="text-[11px] text-gray-400">{dateStr}</p>
      </td>
      <td className="py-3.5 px-4">
        <h4 className="font-bold text-gray-900">{buyerName}</h4>
        <p className="text-[11px] text-gray-500">{location}</p>
        {buyerEmail && <p className="text-[10px] text-gray-400">{buyerEmail}</p>}
      </td>
      <td className="py-3.5 px-4">
        <p className="font-bold text-gray-800">{itemSummary}</p>
        {otherItemsCount && (
          <span className="text-[10px] text-gray-500 font-medium">{otherItemsCount}</span>
        )}
      </td>
      <td className="py-3.5 px-4">
        <p className="font-bold text-gray-800">{order.courier_name || 'JNE Regular'}</p>
        <span className="text-[10px] text-gray-500 font-mono">
          {order.tracking_number ? `Resi: ${order.tracking_number}` : 'Belum ada resi'}
        </span>
      </td>
      <td className="py-3.5 px-4">
        <AdminOrderStatusBadge status={order.status} />
      </td>
      <td className="py-3.5 px-4 font-black text-gray-900">{amount}</td>
      <td className="py-3.5 px-4 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <a
            href={`http://localhost:5001/api/shippings/order/${order.id}/label`}
            target="_blank"
            rel="noreferrer"
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-all flex items-center gap-1 cursor-pointer"
            title="Cetak Label Resi Pengiriman (Biteship Thermal)"
          >
            <Printer size={13} />
            <span>Label</span>
          </a>
          <button
            type="button"
            onClick={() => onOpenShippingModal(order)}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-black text-white hover:bg-gray-800 transition-all flex items-center gap-1 cursor-pointer"
            title="Input atau perbarui resi kurir"
          >
            <Truck size={13} />
            <span>Resi</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenStatusModal(order)}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-label bg-gray-100 text-gray-800 hover:bg-gray-200 transition-all flex items-center gap-1 cursor-pointer"
            title="Ubah status pesanan"
          >
            <Edit3 size={13} />
            <span>Status</span>
          </button>
        </div>
      </td>
    </tr>
  );
};
