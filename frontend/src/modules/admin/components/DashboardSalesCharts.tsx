import React, { useMemo } from 'react';
import { ArrowUpRight, ArrowDownRight, ChevronDown } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { chartConfig } from '../constants';
import {
  CategoryRange,
  CategorySalesData,
  SalesChartData,
  SalesRange,
} from '../types';

interface DashboardSalesChartsProps {
  salesChart: SalesChartData;
  salesRange: SalesRange;
  onSalesRangeChange: (range: SalesRange) => void;
  categorySales: CategorySalesData;
  categoryRange: CategoryRange;
  onCategoryRangeChange: (range: CategoryRange) => void;
}

const formatCompactRupiah = (val: number) => {
  if (val >= 1_000_000_000) return `Rp ${(val / 1_000_000_000).toFixed(1)}M`;
  if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)}jt`;
  if (val >= 1_000) return `Rp ${Math.round(val / 1_000)}rb`;
  return `Rp ${val}`;
};

export const DashboardSalesCharts: React.FC<DashboardSalesChartsProps> = ({
  salesChart,
  salesRange,
  onSalesRangeChange,
  categorySales,
  categoryRange,
  onCategoryRangeChange,
}) => {
  const pieConfig = useMemo<ChartConfig>(() => {
    const cfg: ChartConfig = {};
    for (const cat of categorySales.categories) {
      cfg[cat.category] = { label: cat.label, color: cat.color };
    }
    return cfg;
  }, [categorySales.categories]);

  const hasPieSales = categorySales.totalUnitsSold > 0;
  const donutData = hasPieSales
    ? categorySales.categories.filter((c) => c.value > 0)
    : [{ category: 'empty', label: 'Belum ada penjualan', value: 1, color: '#e2e8f0' }];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* LEFT CARD: Sales Trend Area Chart */}
      <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-base font-extrabold font-headline text-gray-900">
                Sales Revenue Trend
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-2xl font-black font-headline text-gray-900">
                  Rp {salesChart.totalSales.toLocaleString('id-ID')}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${
                    salesChart.growthPercent >= 0
                      ? 'bg-blue-50 text-blue-700 border-blue-200/60'
                      : 'bg-rose-50 text-rose-700 border-rose-200/60'
                  }`}
                >
                  {salesChart.growthPercent >= 0 ? (
                    <ArrowUpRight className="w-3 h-3 text-blue-600" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 text-rose-600" />
                  )}
                  <span>{Math.abs(salesChart.growthPercent)}%</span>
                </span>
                {salesChart.peak && salesChart.peak.sales > 0 && (
                  <span className="bg-blue-600 text-white font-mono text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs">
                    Peak ({salesChart.peak.label}): Rp {salesChart.peak.sales.toLocaleString('id-ID')}
                  </span>
                )}
              </div>
            </div>

            <div className="relative">
              <select
                value={salesRange}
                onChange={(e) => onSalesRangeChange(e.target.value as SalesRange)}
                className="appearance-none bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl px-3.5 py-1.5 pr-8 cursor-pointer focus:outline-none transition-all"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Chart Container */}
          <div className="w-full h-60 pt-4 relative">
            <ChartContainer config={chartConfig} className="h-56 w-full">
              <AreaChart data={salesChart.series} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />

                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={16}
                  className="text-[10px] font-label font-bold text-gray-400"
                />

                <YAxis
                  domain={[0, 'auto']}
                  width={68}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={formatCompactRupiah}
                  className="text-[10px] font-label font-bold text-gray-400"
                />

                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      indicator="dot"
                      formatter={(value) => (
                        <span className="font-bold text-gray-900">
                          Rp {Number(value || 0).toLocaleString('id-ID')}
                        </span>
                      )}
                    />
                  }
                />

                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#blueGradient)"
                />
              </AreaChart>
            </ChartContainer>
          </div>
        </div>
      </div>

      {/* RIGHT CARD: Sales By Category Donut Chart */}
      <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold font-headline text-gray-900">
              Sales By Category
            </h2>

            <div className="relative">
              <select
                value={categoryRange}
                onChange={(e) => onCategoryRangeChange(e.target.value as CategoryRange)}
                className="appearance-none bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl px-3.5 py-1.5 pr-8 cursor-pointer focus:outline-none transition-all"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="all">All Time</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Donut Chart with Center Badge */}
          <div className="relative w-full h-48 flex items-center justify-center">
            <ChartContainer config={pieConfig} className="mx-auto aspect-square h-48 w-full">
              <PieChart>
                {hasPieSales && (
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel indicator="dot" />}
                  />
                )}
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={hasPieSales ? 3 : 0}
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-xl font-black font-headline text-gray-900 leading-none">
                {categorySales.totalUnitsSold.toLocaleString('id-ID')}
              </span>
              <span
                className={`mt-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                  categorySales.growthPercent >= 0
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {categorySales.growthPercent >= 0 ? `+${categorySales.growthPercent}%` : `${categorySales.growthPercent}%`}
              </span>
            </div>
          </div>

          {/* Category Legend Badges */}
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-label">
            {categorySales.categories.length === 0 ? (
              <div className="col-span-2 text-center py-3 text-gray-400 text-xs">
                Belum ada kategori terdaftar.
              </div>
            ) : (
              categorySales.categories.map((cat) => (
                <div
                  key={cat.categoryId}
                  className="flex items-center justify-between p-2 bg-gray-50/70 rounded-xl border border-gray-100"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-gray-600 font-bold text-[11px] truncate">{cat.label}</span>
                  </div>
                  <span className="font-extrabold text-gray-900 text-[11px] ml-2">
                    {cat.units.toLocaleString('id-ID')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-label">
          <span className="text-gray-400 font-medium">Total Number of Sales (Units)</span>
          <span className="font-black text-gray-900 text-sm">
            {categorySales.allTimeSalesCount.toLocaleString('id-ID')}
          </span>
        </div>
      </div>
    </div>
  );
};
