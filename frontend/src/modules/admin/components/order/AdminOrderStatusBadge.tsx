import React from 'react';
import { Clock, CheckCircle2, Truck, XCircle, Package } from 'lucide-react';
import { ADMIN_ORDER_STATUS_CONFIG } from '../../constants';
import { AdminOrderStatusBadgeProps } from '../../../../types';

const ICON_MAP = {
  Clock,
  CheckCircle2,
  Package,
  Truck,
  XCircle,
};

export const AdminOrderStatusBadge: React.FC<AdminOrderStatusBadgeProps> = ({ status }) => {
  const s = (status || '').toLowerCase();
  const config = ADMIN_ORDER_STATUS_CONFIG[s];

  if (!config) {
    return <span className="font-bold text-xs text-gray-900">{status}</span>;
  }

  const Icon = ICON_MAP[config.iconType];

  return (
    <span className={`inline-flex items-center gap-1.5 font-bold text-xs ${config.textColor}`}>
      <Icon className={`w-3.5 h-3.5 ${config.iconColor}`} />
      <span>{config.label}</span>
    </span>
  );
};

export default AdminOrderStatusBadge;
