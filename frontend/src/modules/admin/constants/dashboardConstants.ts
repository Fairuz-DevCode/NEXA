import type { ChartConfig } from '@/components/ui/chart';
import featureBasket from '../../../assets/img/feature-basket.webp';

// Sparkline Configs & Data for Shadcn UI Chart
export const whiteSparklineConfig = {
  trend: {
    label: 'Trend',
    color: '#ffffff',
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

export const sparklineUpData = [
  { val: 15 },
  { val: 28 },
  { val: 18 },
  { val: 32 },
  { val: 25 },
  { val: 38 },
  { val: 42 },
];

export const sparklineDownData = [
  { val: 42 },
  { val: 35 },
  { val: 38 },
  { val: 24 },
  { val: 28 },
  { val: 18 },
  { val: 14 },
];

// Data Transaksi Mingguan untuk Chart Penjualan Kategori
export const weeklySalesData = [
  { day: 'MON', sales: 4400, valDisplay: 'Rp 4.400.000' },
  { day: 'TUE', sales: 4550, valDisplay: 'Rp 4.550.000' },
  { day: 'WED', sales: 4520, valDisplay: 'Rp 4.520.000' },
  { day: 'THU', sales: 4680, valDisplay: 'Rp 4.680.000' },
  { day: 'FRI', sales: 4645.8, valDisplay: 'Rp 4.645.800', highlight: true },
  { day: 'SAT', sales: 4410, valDisplay: 'Rp 4.410.000' },
  { day: 'SUN', sales: 4520, valDisplay: 'Rp 4.520.000' },
];

// Data Pie/Donut Chart Sales by Category
export const categoryPieData = [
  { category: 'sneakers', value: 34000, color: '#059669', label: 'Sneakers', count: '34,000' },
  { category: 'apparel', value: 25500, color: '#10b981', label: 'Apparel', count: '25,500' },
  { category: 'accessories', value: 25600, color: '#34d399', label: 'Accessories', count: '25,600' },
  { category: 'boots', value: 17000, color: '#6ee7b7', label: 'Boots', count: '17,000' },
];

export const chartConfig = {
  sales: {
    label: 'Penjualan Kategori',
    color: '#059669',
  },
} satisfies ChartConfig;

export const pieChartConfig = {
  sneakers: {
    label: 'Sneakers',
    color: '#059669',
  },
  apparel: {
    label: 'Apparel',
    color: '#10b981',
  },
  accessories: {
    label: 'Accessories',
    color: '#34d399',
  },
  boots: {
    label: 'Boots & Formal',
    color: '#6ee7b7',
  },
} satisfies ChartConfig;

// Top Products List Data
export const topProductsData = [
  {
    id: 1,
    name: 'New Balance 550 Grey',
    sold: '142 sold',
    price: 'Rp 1.850.000',
    image: featureBasket,
  },
];

// Recent Orders List Data
export const recentOrdersData = [
  {
    id: 1,
    product: 'New Balance 990v6 Grey',
    image: featureBasket,
    date: 'May 2, 2026',
    status: 'Received',
    price: 'Rp 3.850.000',
    customer: 'Alex Turner',
  },
];

export const AUDIT_LOGS = [
  {
    time: '28/09 14:41:03',
    actor: 'fafa.ops (SuperAdmin)',
    action: 'UPDATE_PRICE_BATCH',
    target: 'SKU: STX-CBL-BRN-04',
    status: 'SUCCESS (200)',
    statusColor: 'bg-emerald-100 text-emerald-800',
  },
  {
    time: '28/09 13:20:18',
    actor: 'dimas.curator (Inspector)',
    action: 'NFC_TAG_ISSUED',
    target: 'OID: SX-882109',
    status: 'SUCCESS (200)',
    statusColor: 'bg-emerald-100 text-emerald-800',
  },
  {
    time: '28/09 11:05:44',
    actor: 'asia.gateway (System)',
    action: 'PAYMENT_WEBHOOK',
    target: 'VR: 02741300218',
    status: 'SETTLED',
    statusColor: 'bg-blue-100 text-blue-800',
  },
  {
    time: '28/09 09:12:30',
    actor: 'guest.attempt (Unknown)',
    action: 'FAILED_AUTH_CHALLENGE',
    target: 'IP: 180.229.181.4',
    status: 'BLOCKED (401)',
    statusColor: 'bg-red-100 text-red-800',
  },
];
