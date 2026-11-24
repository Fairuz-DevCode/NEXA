import React from 'react';
import {
  ArrowUpRight,
  ShoppingBag,
  Package,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { AreaChart, Area } from 'recharts';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import {
  whiteSparklineConfig,
  greenSparklineConfig,
  redSparklineConfig,
  sparklineUpData,
  sparklineDownData,
} from '../constants';

const ShadcnSparkline: React.FC<{
  config: ChartConfig;
  data: { val: number }[];
  color: string;
  gradientId: string;
}> = ({ config, data, color, gradientId }) => (
  <div className="w-20 h-9 flex items-center justify-end">
    <ChartContainer config={config} className="h-9 w-20">
      <AreaChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.4} />
            <stop offset="100%" stopColor={color} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="val"
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          fillOpacity={1}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  </div>
);

export const DashboardStatCards: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* CARD 1: Total Revenue */}
      <div className="bg-emerald-600 text-white p-5 rounded-3xl shadow-lg shadow-emerald-600/25 relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-bold text-white/90 font-label">Total Revenue</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center cursor-pointer hover:bg-white/30 transition-colors">
              <ArrowUpRight className="w-4 h-4 text-white" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-white mb-1">
            Rp 842.650.000
          </h3>
        </div>

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-semibold text-emerald-100 font-label flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-white" />
            <span>↑ 18.2% this week</span>
          </span>
          <ShadcnSparkline config={whiteSparklineConfig} data={sparklineUpData} color="#ffffff" gradientId="gradWhite" />
        </div>
      </div>

      {/* CARD 2: Total Orders */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center">
                <ShoppingBag className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-xs font-bold text-gray-500 font-label">Total Orders</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900 mb-1">
            3,842
          </h3>
        </div>

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-bold text-emerald-600 font-label flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>↑ 12.5% this week</span>
          </span>
          <ShadcnSparkline config={greenSparklineConfig} data={sparklineUpData} color="#10b981" gradientId="gradGreen1" />
        </div>
      </div>

      {/* CARD 3: Total Product */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-purple-50 flex items-center justify-center">
                <Package className="w-3.5 h-3.5 text-purple-600" />
              </div>
              <span className="text-xs font-bold text-gray-500 font-label">Total Product</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900 mb-1">
            1,247
          </h3>
        </div>

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-bold text-rose-500 font-label flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>↓ 2.3% this week</span>
          </span>
          <ShadcnSparkline config={redSparklineConfig} data={sparklineDownData} color="#f43f5e" gradientId="gradRed" />
        </div>
      </div>

      {/* CARD 4: Active Customers */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-rose-50 flex items-center justify-center">
                <Users className="w-3.5 h-3.5 text-rose-600" />
              </div>
              <span className="text-xs font-bold text-gray-500 font-label">Active Customers</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900 mb-1">
            8,234
          </h3>
        </div>

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-bold text-emerald-600 font-label flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>↑ 24.6% this week</span>
          </span>
          <ShadcnSparkline config={greenSparklineConfig} data={sparklineUpData} color="#10b981" gradientId="gradGreen2" />
        </div>
      </div>
    </div>
  );
};
