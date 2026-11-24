import React from 'react';
import { Clock, CheckCircle2, Truck, XCircle } from 'lucide-react';
import { Badge } from '../../../shared';

export const AdminOrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toLowerCase();
  switch (s) {
    case 'pending':
      return (
        <Badge variant="warning" size="sm" className="rounded-full">
          <Clock className="w-3 h-3" /> Menunggu Bayar
        </Badge>
      );
    case 'paid':
      return (
        <Badge variant="blue" size="sm" className="rounded-full">
          <CheckCircle2 className="w-3 h-3" /> Sudah Dibayar
        </Badge>
      );
    case 'shipped':
      return (
        <Badge variant="blue" size="sm" className="rounded-full bg-purple-50 text-purple-800 border-purple-200">
          <Truck className="w-3 h-3" /> Dikirim
        </Badge>
      );
    case 'completed':
      return (
        <Badge variant="success" size="sm" className="rounded-full">
          <CheckCircle2 className="w-3 h-3" /> Selesai
        </Badge>
      );
    case 'cancel':
      return (
        <Badge variant="danger" size="sm" className="rounded-full">
          <XCircle className="w-3 h-3" /> Dibatalkan
        </Badge>
      );
    default:
      return (
        <Badge variant="default" size="sm" className="rounded-full">
          {status}
        </Badge>
      );
  }
};

export default AdminOrderStatusBadge;
