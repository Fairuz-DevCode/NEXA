import React from 'react';
import { ChevronDown, Filter } from 'lucide-react';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import { RecentOrderItem, TopProductItem, TopProductsRange } from '../types';
import { AdminOrderStatusBadge } from './AdminOrderStatusBadge';

interface DashboardRecentAndTopProps {
  topProducts: TopProductItem[];
  topRange: TopProductsRange;
  onTopRangeChange: (range: TopProductsRange) => void;
  recentOrders: RecentOrderItem[];
  orderStatus: string;
  onOrderStatusChange: (status: string) => void;
  onViewAllProducts: () => void;
  onViewAllOrders: () => void;
}

const formatOrderDate = (isoDate: string) => {
  if (!isoDate) return '-';
  try {
    return new Date(isoDate).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
};

export const DashboardRecentAndTop: React.FC<DashboardRecentAndTopProps> = ({
  topProducts,
  topRange,
  onTopRangeChange,
  recentOrders,
  orderStatus,
  onOrderStatusChange,
  onViewAllProducts,
  onViewAllOrders,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* LEFT CARD: Top Products */}
      <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold font-headline text-gray-900">
              Top Products
            </h2>

            <div className="relative">
              <select
                value={topRange}
                onChange={(e) => onTopRangeChange(e.target.value as TopProductsRange)}
                className="appearance-none bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl px-3.5 py-1.5 pr-8 cursor-pointer focus:outline-none transition-all"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="all">All Time</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-3">
            {topProducts.length === 0 ? (
              <div className="p-6 text-center bg-gray-50/80 rounded-2xl border border-gray-100 text-xs text-gray-400 font-label">
                Belum ada penjualan produk terkonfirmasi.
              </div>
            ) : (
              topProducts.slice(0, 5).map((prod) => (
                <div
                  key={prod.id}
                  className="p-3 bg-gray-50/80 rounded-2xl border border-gray-100 flex items-center justify-between gap-3 hover:bg-gray-100/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getImageUrl(prod.img_url)}
                      alt={prod.name}
                      className="w-11 h-11 object-contain mix-blend-multiply shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-gray-900 leading-tight truncate">
                        {prod.name}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-label mt-0.5">
                        {prod.soldCount.toLocaleString('id-ID')} terjual • {prod.sku}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-gray-400 line-through block font-normal leading-none">
                      Rp {(Math.round((prod.price * 1.1) / 1000) * 1000).toLocaleString('id-ID')}
                    </span>
                    <span className="text-xs font-black font-headline text-gray-900 leading-tight">
                      Rp {prod.price.toLocaleString('id-ID')}
                    </span>
                    <span className="inline-block text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-200/80 rounded px-1 mt-0.5">
                      Anchor 10%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onViewAllProducts}
          className="w-full mt-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-2xl text-xs font-bold font-label transition-colors cursor-pointer border border-gray-200/80"
        >
          Lihat Semua Katalog Top Seller
        </button>
      </div>

      {/* RIGHT CARD: Recent Orders */}
      <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-extrabold font-headline text-gray-900">
                Recent Order
              </h2>
              <button
                type="button"
                onClick={onViewAllOrders}
                className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Lihat Semua
              </button>
            </div>

            <div className="relative">
              <Filter className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={orderStatus}
                onChange={(e) => onOrderStatusChange(e.target.value)}
                className="appearance-none bg-gray-50 hover:bg-gray-100 text-gray-700 pl-8 pr-8 py-1.5 rounded-xl border border-gray-200 text-xs font-bold transition-all cursor-pointer focus:outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="packing">Packing</option>
                <option value="shipped">Shipped</option>
                <option value="completed">Completed</option>
                <option value="cancel">Cancel</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-left text-xs font-body border-collapse">
              <thead>
                <tr className="bg-gray-50/80 text-gray-400 font-label font-bold text-[11px] border-b border-gray-100">
                  <th className="py-3 px-3.5">Order ID</th>
                  <th className="py-3 px-3.5 border-l border-gray-100">Product</th>
                  <th className="py-3 px-3.5 border-l border-gray-100">Date</th>
                  <th className="py-3 px-3.5 border-l border-gray-100">Status</th>
                  <th className="py-3 px-3.5 border-l border-gray-100">Price</th>
                  <th className="py-3 px-3.5 border-l border-gray-100">Customer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white text-xs">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400 font-label">
                      Belum ada transaksi pesanan pada filter ini.
                    </td>
                  </tr>
                ) : (
                  recentOrders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-3.5 px-3.5 font-mono font-bold text-gray-500 text-[11px]">
                        {order.order_number}
                      </td>
                      <td className="py-3.5 px-3.5 border-l border-gray-100">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={getImageUrl(order.primary_product?.img_url)}
                            alt={order.primary_product?.name || 'Produk'}
                            className="w-9 h-9 object-contain shrink-0"
                          />
                          <div>
                            <span className="font-extrabold text-gray-900 line-clamp-1">
                              {order.primary_product?.name || 'Item Pesanan'}
                            </span>
                            {order.items_count > 1 && (
                              <span className="text-[10px] text-gray-400 font-label">
                                Total {order.items_count} item
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5 text-gray-500 font-label whitespace-nowrap border-l border-gray-100">
                        {formatOrderDate(order.created_at)}
                      </td>
                      <td className="py-3.5 px-3.5 border-l border-gray-100">
                        <AdminOrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-3.5 px-3.5 font-black font-headline text-gray-900 whitespace-nowrap border-l border-gray-100">
                        Rp {order.total_amount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-3.5 font-medium text-gray-700 font-label border-l border-gray-100">
                        {order.customer_name}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
