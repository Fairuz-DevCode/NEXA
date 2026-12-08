import type { ChartConfig } from '@/components/ui/chart';
import { TableColumnHeader } from './adminOrderConstants';

export const whiteSparklineConfig = {
  trend: {
    label: 'Trend',
    color: '#ffffff',
  },
} satisfies ChartConfig;

export const blueSparklineConfig = {
  trend: {
    label: 'Trend',
    color: '#2563eb',
  },
} satisfies ChartConfig;

export const greenSparklineConfig = {
  trend: {
    label: 'Trend',
    color: '#10b981',
  },
} satisfies ChartConfig;

export const redSparklineConfig = {
  trend: {
    label: 'Trend',
    color: '#f43f5e',
  },
} satisfies ChartConfig;

export const amberSparklineConfig = {
  trend: {
    label: 'Trend',
    color: '#d97706',
  },
} satisfies ChartConfig;

export const chartConfig = {
  sales: {
    label: 'Penjualan',
    color: '#2563eb',
  },
} satisfies ChartConfig;

export const DASHBOARD_RECENT_ORDERS_COLUMNS: TableColumnHeader[] = [
  { label: 'Order ID', align: 'left', className: 'py-3 px-3.5' },
  { label: 'Product', align: 'left', className: 'py-3 px-3.5 border-l border-gray-100' },
  { label: 'Date', align: 'left', className: 'py-3 px-3.5 border-l border-gray-100' },
  { label: 'Status', align: 'left', className: 'py-3 px-3.5 border-l border-gray-100' },
  { label: 'Price', align: 'left', className: 'py-3 px-3.5 border-l border-gray-100' },
  { label: 'Customer', align: 'left', className: 'py-3 px-3.5 border-l border-gray-100' },
];

