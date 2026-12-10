import React from 'react';
import { Clock, RefreshCw, Truck, CheckCircle2, XCircle, Package } from 'lucide-react';
import { Badge } from '@/components/ui';

export const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toUpperCase();
  switch (s) {
    case 'PENDING':
      return (
        <Badge variant="danger" size="md" className="rounded-full">
          <Clock className="w-3.5 h-3.5 text-white" /> Menunggu Pembayaran
        </Badge>
      );
    case 'PAID':
    case 'PROCESSING':
      return (
        <Badge variant="blue" size="md" className="rounded-full">
          <RefreshCw className="w-3.5 h-3.5 text-white" /> Sedang Diproses
        </Badge>
      );
    case 'PACKING':
      return (
        <Badge variant="warning" size="md" className="rounded-full">
          <Package className="w-3.5 h-3.5 text-white" /> Sedang Dikemas
        </Badge>
      );
    case 'SHIPPED':
      return (
        <Badge variant="blue" size="md" className="rounded-full bg-purple-600 text-white">
          <Truck className="w-3.5 h-3.5 text-white" /> Dalam Pengiriman
        </Badge>
      );
    case 'COMPLETED':
    case 'DELIVERED':
      return (
        <Badge variant="success" size="md" className="rounded-full">
          <CheckCircle2 className="w-3.5 h-3.5 text-white" /> Selesai
        </Badge>
      );
    case 'CANCELLED':
    case 'CANCEL':
      return (
        <Badge variant="danger" size="md" className="rounded-full">
          <XCircle className="w-3.5 h-3.5 text-white" /> Dibatalkan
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
