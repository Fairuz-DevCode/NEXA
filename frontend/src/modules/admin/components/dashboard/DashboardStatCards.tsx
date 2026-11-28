import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Ticket, Package, Truck } from 'lucide-react';
import { AreaChart, Area } from 'recharts';
import { ChartContainer, type ChartConfig } from '@/components/ui/chart';
import {
  whiteSparklineConfig,
  blueSparklineConfig,
  redSparklineConfig,
  amberSparklineConfig,
} from '../../constants';
import { DashboardStatsData, SparklinePoint } from '../../../../types';

interface StatCardItemProps {
  title: string;
  amount: string;
  sparklineData: SparklinePoint[];
  sparklineConfig: ChartConfig;
  sparklineColor: string;
  gradientId: string;
  changePercent: number;
  changePositive: boolean;
  changeLabel?: string;
  subText: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  cardBg?: string;
  isDark?: boolean;
  actionText?: string;
  onAction?: () => void;
}

const StatCardItem: React.FC<StatCardItemProps> = ({
  title,
  amount,
  sparklineData,
  sparklineConfig,
  sparklineColor,
  gradientId,
  changePercent,
  changePositive,
  changeLabel = 'vs bln lalu',
  subText,
  icon: Icon,
  iconBg,
  cardBg = 'bg-white border-gray-100 shadow-xs',
  isDark = false,
  actionText,
  onAction,
}) => {
  const safeData = sparklineData.length > 0 ? sparklineData : [{ val: 0 }, { val: 0 }];

  return (
    <div className={`p-6 rounded-3xl border flex flex-col justify-between ${cardBg}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${iconBg}`}>
              <Icon className="w-4 h-4" />
            </div>
            <span className={`text-xs font-bold font-label ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {title}
            </span>
          </div>

          <div className="w-20 h-9 flex items-center justify-end">
            <ChartContainer config={sparklineConfig} className="h-9 w-20">
              <AreaChart data={safeData} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={sparklineColor} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={sparklineColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke={sparklineColor}
                  strokeWidth={2.5}
                  fill={`url(#${gradientId})`}
                  fillOpacity={1}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        </div>

        <h3 className={`text-2xl font-black font-headline ${isDark ? 'text-white' : 'text-gray-900'} leading-none tracking-tight`}>
          {amount}
        </h3>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100/30 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold font-mono">
          <span className={changePositive ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')}>
            {changePositive ? '+' : ''}{changePercent}%
          </span>
          <span className={`text-[10px] font-normal ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>
            {changeLabel}
          </span>
        </div>

        {onAction && actionText ? (
          <button
            type="button"
            onClick={onAction}
            className={`text-[11px] font-bold transition-all cursor-pointer ${
              isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
            }`}
          >
            {actionText}
          </button>
        ) : (
          <span className={`text-[11px] font-medium ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>
            {subText}
          </span>
        )}
      </div>
    </div>
  );
};

interface DashboardStatCardsProps {
  stats: DashboardStatsData;
  onNavigateToCustomers?: () => void;
  onNavigateToOrders?: (subTab?: 'logistics' | 'finance') => void;
  onNavigateToProducts?: () => void;
}

export const DashboardStatCards: React.FC<DashboardStatCardsProps> = ({
  stats,
  onNavigateToOrders,
  onNavigateToProducts,
}) => {
  const navigate = useNavigate();

  const handleOrdersClick = (subTab?: 'logistics' | 'finance') => {
    if (onNavigateToOrders) {
      onNavigateToOrders(subTab);
    } else {
      navigate(subTab ? `/admin/orders?tab=${subTab}` : '/admin/orders');
    }
  };

  const handleProductsClick = () => {
    if (onNavigateToProducts) {
      onNavigateToProducts();
    } else {
      navigate('/admin/products');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      <StatCardItem
        title="Pendapatan Bersih"
        amount={`Rp ${stats.totalRevenue.toLocaleString('id-ID')}`}
        sparklineData={stats.revenueSparkline}
        sparklineConfig={whiteSparklineConfig}
        sparklineColor="#ffffff"
        gradientId="revGradDark"
        changePercent={stats.revenueChange}
        changePositive={stats.revenueChange >= 0}
        subText="Arus kas bersih"
        icon={DollarSign}
        iconBg="bg-white/10 text-white"
        cardBg="bg-gray-950 text-white border-gray-900 shadow-xl shadow-gray-900/10"
        isDark={true}
        actionText="Buku Kas →"
        onAction={() => handleOrdersClick('finance')}
      />

      <StatCardItem
        title="Beban Promo Toko"
        amount={`-Rp ${(stats.promoExpense || 0).toLocaleString('id-ID')}`}
        sparklineData={stats.ordersSparkline}
        sparklineConfig={redSparklineConfig}
        sparklineColor="#f43f5e"
        gradientId="promoGrad"
        changePercent={stats.ordersChange}
        changePositive={false}
        subText="Diskon & Subsidi"
        icon={Ticket}
        iconBg="bg-rose-50 text-rose-600"
        actionText="Kelola Voucher →"
        onAction={() => navigate('/admin/discount')}
      />

      <StatCardItem
        title="Katalog & Matriks Stok"
        amount={`${stats.totalProducts.toLocaleString('id-ID')} SKU`}
        sparklineData={stats.productsSparkline}
        sparklineConfig={blueSparklineConfig}
        sparklineColor="#2563eb"
        gradientId="prodGrad"
        changePercent={stats.productsChange}
        changePositive={stats.productsChange >= 0}
        subText="Item terdaftar"
        icon={Package}
        iconBg="bg-blue-50 text-blue-600"
        actionText="Matriks Vault →"
        onAction={handleProductsClick}
      />

      <StatCardItem
        title="Operasional Logistik"
        amount={`${stats.totalOrders.toLocaleString('id-ID')} Resi`}
        sparklineData={stats.ordersSparkline}
        sparklineConfig={amberSparklineConfig}
        sparklineColor="#d97706"
        gradientId="orderGrad"
        changePercent={stats.ordersChange}
        changePositive={stats.ordersChange >= 0}
        subText="Total pengiriman"
        icon={Truck}
        iconBg="bg-amber-50 text-amber-600"
        actionText="Kelola Pesanan →"
        onAction={() => handleOrdersClick('logistics')}
      />
    </div>
  );
};
