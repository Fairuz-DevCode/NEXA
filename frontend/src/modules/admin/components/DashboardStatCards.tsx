import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Package,
  DollarSign,
  Ticket,
  Truck,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { AreaChart, Area } from 'recharts';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import {
  whiteSparklineConfig,
  blueSparklineConfig,
  redSparklineConfig,
  amberSparklineConfig,
} from '../constants';
import { DashboardStatsData, SparklinePoint } from '../types';

const ShadcnSparkline: React.FC<{
  config: ChartConfig;
  data: SparklinePoint[];
  color: string;
  gradientId: string;
}> = ({ config, data, color, gradientId }) => {
  const safeData = data.length > 0 ? data : [{ val: 0 }, { val: 0 }];
  return (
    <div className="w-20 h-9 flex items-center justify-end">
      <ChartContainer config={config} className="h-9 w-20">
        <AreaChart data={safeData} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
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
};

interface DashboardStatCardsProps {
  stats: DashboardStatsData;
  onNavigateToCustomers?: () => void;
  onNavigateToOrders?: (subTab?: 'logistics' | 'finance') => void;
  onNavigateToProducts?: () => void;
}

const formatGrowthLabel = (val: number) => {
  const sign = val >= 0 ? '↑' : '↓';
  const abs = Math.abs(val);
  return `${sign} ${abs}% this week`;
};

export const DashboardStatCards: React.FC<DashboardStatCardsProps> = ({
  stats,
  onNavigateToOrders,
}) => {
  const navigate = useNavigate();

  const handleOpenFinance = () => {
    if (onNavigateToOrders) {
      onNavigateToOrders('finance');
    } else {
      navigate('/admin/orders?tab=finance');
    }
  };

  // 1. Bersih Produk Toko (Net Store Revenue)
  const netRevenue = stats.totalNetStoreRevenue ?? stats.totalRevenue ?? 0;
  const netGrowth = stats.netRevenueGrowth ?? stats.revenueGrowth ?? 0;
  const netSparkline = stats.netRevenueSparkline || stats.revenueSparkline || [];

  // 2. Nilai Pesanan Kotor (Gross Sales / GMV)
  const grossSales = stats.totalGrossSales ?? stats.totalRevenue ?? 0;
  const grossGrowth = stats.grossSalesGrowth ?? stats.ordersGrowth ?? 0;
  const grossSparkline = stats.grossSalesSparkline || stats.ordersSparkline || [];

  // 3. Beban Promo & Poin (Promo Expense)
  const promoExpense = stats.totalPromoExpense ?? 0;
  const promoGrowth = stats.promoExpenseGrowth ?? 0;
  const promoSparkline = stats.promoExpenseSparkline || [];

  // 4. Kewajiban Kurir (Courier Obligation JNE)
  const courierTotal = stats.totalCourierObligation ?? 0;
  const courierGrowth = stats.courierGrowth ?? 0;
  const courierSparkline = stats.courierSparkline || [];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* CARD 1 (PALING KIRI - BLUE HERO CARD): Bersih Produk Toko */}
      <div
        onClick={handleOpenFinance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpenFinance();
        }}
        className="bg-blue-600 text-white p-5 rounded-3xl shadow-lg shadow-blue-600/25 relative overflow-hidden flex flex-col justify-between cursor-pointer hover:bg-blue-700/95 transition-all group"
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-bold text-white/90 font-label tracking-wide uppercase">
                Bersih Produk Toko
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenFinance();
              }}
              title="Buka Rekap Finansial"
              className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center cursor-pointer hover:bg-white/30 transition-colors"
            >
              <ArrowUpRight className="w-4 h-4 text-white" />
            </button>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-white mb-0.5">
            Rp {netRevenue.toLocaleString('id-ID')}
          </h3>
          <p className="text-[11px] text-blue-100 font-medium">
            Hak Bersih Kas Toko Setelah Ongkir
          </p>
        </div>

        <div className="flex items-center justify-between mt-4 pt-2 border-t border-white/10">
          <span className="text-xs font-semibold text-blue-100 font-label flex items-center gap-1">
            {netGrowth >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-white" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-blue-200" />
            )}
            <span>{formatGrowthLabel(netGrowth)}</span>
          </span>
          <ShadcnSparkline
            config={whiteSparklineConfig}
            data={netSparkline}
            color="#ffffff"
            gradientId="gradNetRev"
          />
        </div>
      </div>

      {/* CARD 2: Nilai Pesanan Kotor (Gross Sales) */}
      <div
        onClick={handleOpenFinance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpenFinance();
        }}
        className="bg-white p-5 rounded-3xl border border-blue-100/80 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Package className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-xs font-bold text-gray-500 font-label tracking-wide uppercase">
                Nilai Pesanan Kotor
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenFinance();
              }}
              title="Buka Rekap Finansial"
              className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600" />
            </button>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900 mb-0.5">
            Rp {grossSales.toLocaleString('id-ID')}
          </h3>
          <p className="text-[11px] text-gray-400 font-medium">
            Katalog Produk + Ongkir Asli
          </p>
        </div>

        <div className="flex items-center justify-between mt-4 pt-2 border-t border-gray-100">
          <span
            className={`text-xs font-bold font-label flex items-center gap-1 ${
              grossGrowth >= 0 ? 'text-emerald-600' : 'text-rose-500'
            }`}
          >
            {grossGrowth >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            <span>{formatGrowthLabel(grossGrowth)}</span>
          </span>
          <ShadcnSparkline
            config={blueSparklineConfig}
            data={grossSparkline}
            color="#2563eb"
            gradientId="gradGrossSales"
          />
        </div>
      </div>

      {/* CARD 3: Beban Promo & Poin */}
      <div
        onClick={handleOpenFinance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpenFinance();
        }}
        className="bg-white p-5 rounded-3xl border border-blue-100/80 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Ticket className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-xs font-bold text-gray-500 font-label tracking-wide uppercase">
                Beban Promo & Poin
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenFinance();
              }}
              title="Buka Rekap Finansial"
              className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600" />
            </button>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900 mb-0.5">
            -Rp {promoExpense.toLocaleString('id-ID')}
          </h3>
          <p className="text-[11px] text-gray-400 font-medium">
            Diskon Toko & Subsidi Ongkir
          </p>
        </div>

        <div className="flex items-center justify-between mt-4 pt-2 border-t border-gray-100">
          <span
            className={`text-xs font-bold font-label flex items-center gap-1 ${
              promoGrowth <= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {promoGrowth <= 0 ? (
              <TrendingDown className="w-3.5 h-3.5" />
            ) : (
              <TrendingUp className="w-3.5 h-3.5" />
            )}
            <span>{formatGrowthLabel(promoGrowth)}</span>
          </span>
          <ShadcnSparkline
            config={redSparklineConfig}
            data={promoSparkline}
            color="#f43f5e"
            gradientId="gradPromo"
          />
        </div>
      </div>

      {/* CARD 4: Kewajiban Kurir (JNE) */}
      <div
        onClick={handleOpenFinance}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpenFinance();
        }}
        className="bg-white p-5 rounded-3xl border border-blue-100/80 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Truck className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-xs font-bold text-gray-500 font-label tracking-wide uppercase">
                Kewajiban Kurir (JNE)
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenFinance();
              }}
              title="Buka Rekap Finansial"
              className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600" />
            </button>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900 mb-0.5">
            Rp {courierTotal.toLocaleString('id-ID')}
          </h3>
          <p className="text-[11px] text-gray-400 font-medium">
            Wajib Disetor ke Kurir / JNE
          </p>
        </div>

        <div className="flex items-center justify-between mt-4 pt-2 border-t border-gray-100">
          <span
            className={`text-xs font-bold font-label flex items-center gap-1 ${
              courierGrowth >= 0 ? 'text-amber-600' : 'text-gray-500'
            }`}
          >
            {courierGrowth >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            <span>{formatGrowthLabel(courierGrowth)}</span>
          </span>
          <ShadcnSparkline
            config={amberSparklineConfig}
            data={courierSparkline}
            color="#d97706"
            gradientId="gradCourier"
          />
        </div>
      </div>
    </div>
  );
};
