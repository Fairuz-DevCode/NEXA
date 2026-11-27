import React from 'react';
import { Clock, RefreshCw, Truck, CheckCircle2, XCircle, Package } from 'lucide-react';
import { Badge } from '../../../../shared';

export const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toUpperCase();
  switch (s) {
    case 'PENDING':
      return (
        <Badge variant="warning" size="md" className="rounded-full">
          <Clock className="w-3.5 h-3.5 text-amber-600" /> Menunggu Pembayaran
        </Badge>
      );
    case 'PAID':
    case 'PROCESSING':
      return (
        <Badge variant="blue" size="md" className="rounded-full">
          <RefreshCw className="w-3.5 h-3.5 text-blue-600" /> Sedang Diproses
        </Badge>
      );
    case 'PACKING':
      return (
        <Badge variant="blue" size="md" className="rounded-full bg-amber-50 text-amber-700 border-amber-200">
          <Package className="w-3.5 h-3.5 text-amber-600" /> Sedang Dikemas
        </Badge>
      );
    case 'SHIPPED':
      return (
        <Badge variant="blue" size="md" className="rounded-full bg-purple-50 text-purple-700 border-purple-200">
          <Truck className="w-3.5 h-3.5 text-purple-600" /> Dalam Pengiriman
        </Badge>
      );
    case 'COMPLETED':
    case 'DELIVERED':
      return (
        <Badge variant="success" size="md" className="rounded-full">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Selesai
        </Badge>
      );
    case 'CANCELLED':
    case 'CANCEL':
      return (
        <Badge variant="danger" size="md" className="rounded-full">
          <XCircle className="w-3.5 h-3.5 text-rose-600" /> Dibatalkan
        </Badge>
      );
    default:
      return (
        <Badge variant="default" size="md" className="rounded-full">
          {s}
        </Badge>
      );
  }
};

export default OrderStatusBadge;
