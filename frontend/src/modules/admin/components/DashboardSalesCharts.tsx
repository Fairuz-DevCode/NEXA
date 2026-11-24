import React from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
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
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import {
  weeklySalesData,
  categoryPieData,
  chartConfig,
  pieChartConfig,
} from '../constants';

export const DashboardSalesCharts: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* LEFT CARD: Sales By Category Line/Area Chart */}
      <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-extrabold font-headline text-gray-900">
                Sales By Category
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl font-black font-headline text-gray-900">
                  Rp 18.200.820
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3 text-emerald-600" />
                  <span>8.24%</span>
                </span>
              </div>
            </div>

            <div className="relative">
              <select className="appearance-none bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl px-3.5 py-1.5 pr-8 cursor-pointer focus:outline-none transition-all">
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
              <AreaChart data={weeklySalesData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />

                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  className="text-[10px] font-label font-bold text-gray-400"
                />

                <YAxis
                  domain={[4300, 4800]}
                  width={60}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(val) => `Rp ${val}`}
                  className="text-[10px] font-label font-bold text-gray-400"
                />

                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      indicator="dot"
                      formatter={(value) => (
                        <span className="font-bold text-gray-900">Rp {value?.toLocaleString()}</span>
                      )}
                    />
                  }
                />

                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#059669"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#emeraldGradient)"
                />
              </AreaChart>
            </ChartContainer>

            {/* Active Floating Pill Badge */}
            <div className="absolute top-14 left-[58%] -translate-x-1/2 bg-emerald-600 text-white font-mono text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-lg shadow-emerald-600/30 flex items-center gap-1 border border-white/20">
              <span>Rp 4.645.800</span>
            </div>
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
              <select className="appearance-none bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl px-3.5 py-1.5 pr-8 cursor-pointer focus:outline-none transition-all">
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Donut Chart with Center Badge */}
          <div className="relative w-full h-48 flex items-center justify-center">
            <ChartContainer config={pieChartConfig} className="mx-auto aspect-square h-48 w-full">
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel indicator="dot" />}
                />
                <Pie
                  data={categoryPieData}
                  dataKey="value"
                  nameKey="category"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {categoryPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-xl font-black font-headline text-gray-900 leading-none">
                16,100
              </span>
              <span className="mt-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                + 45%
              </span>
            </div>
          </div>

          {/* Category Legend Badges */}
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-label">
            {categoryPieData.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50/70 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-gray-600 font-bold text-[11px]">{cat.label}</span>
                </div>
                <span className="font-extrabold text-gray-900 text-[11px]">{cat.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-label">
          <span className="text-gray-400 font-medium">Total Number of Sales</span>
          <span className="font-black text-gray-900 text-sm">3,400,031</span>
        </div>
      </div>
    </div>
  );
};
