import React from 'react';
import { Clock, CheckCircle2, Truck, XCircle, Package } from 'lucide-react';

export const AdminOrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toLowerCase();
  switch (s) {
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-xs text-gray-900">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span>Menunggu Bayar</span>
        </span>
      );
    case 'paid':
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-xs text-gray-900">
          <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
          <span>Sudah Dibayar</span>
        </span>
      );
    case 'packing':
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-xs text-amber-700">
          <Package className="w-3.5 h-3.5 text-amber-600" />
          <span>Sedang Dikemas</span>
        </span>
      );
    case 'shipped':
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-xs text-gray-900">
          <Truck className="w-3.5 h-3.5 text-gray-400" />
          <span>Dikirim</span>
        </span>
      );
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-xs text-gray-900">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Selesai</span>
        </span>
      );
    case 'cancel':
    case 'cancelled':
    case 'dibatalkan':
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-xs text-rose-600">
          <XCircle className="w-3.5 h-3.5 text-rose-500" />
          <span>Dibatalkan</span>
        </span>
      );
    default:
      return (
        <span className="font-bold text-xs text-gray-900">
          {status}
        </span>
      );
  }
};

export default AdminOrderStatusBadge;
