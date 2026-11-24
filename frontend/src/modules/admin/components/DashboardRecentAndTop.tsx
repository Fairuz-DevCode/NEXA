import React from 'react';
import { ChevronDown, Filter } from 'lucide-react';
import { topProductsData, recentOrdersData } from '../constants';

export const DashboardRecentAndTop: React.FC = () => {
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
              <select className="appearance-none bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl px-3.5 py-1.5 pr-8 cursor-pointer focus:outline-none transition-all">
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-3">
            {topProductsData.map((prod) => (
              <div key={prod.id} className="p-3 bg-gray-50/80 rounded-2xl border border-gray-100 flex items-center justify-between hover:bg-gray-100/60 transition-colors">
                <div className="flex items-center gap-3">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-11 h-11 rounded-xl object-cover border border-gray-200 shadow-xs"
                  />
                  <div>
                    <h4 className="text-xs font-extrabold text-gray-900 leading-tight">
                      {prod.name}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-label mt-0.5">
                      {prod.sold}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-black font-headline text-gray-900">
                  {prod.price}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button className="w-full mt-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-2xl text-xs font-bold font-label transition-colors cursor-pointer border border-gray-200/80">
          Lihat Semua Katalog Top Seller
        </button>
      </div>

      {/* RIGHT CARD: Recent Orders */}
      <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold font-headline text-gray-900">
            Recent Order
          </h2>

          <button className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs font-bold transition-all cursor-pointer">
            <Filter className="w-3.5 h-3.5 text-gray-500" />
            <span>Filter</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-100">
          <table className="w-full text-left text-xs font-body border-collapse">
            <thead>
              <tr className="bg-gray-50/80 text-gray-400 font-label font-bold text-[11px] border-b border-gray-100">
                <th className="py-3 px-3.5">#</th>
                <th className="py-3 px-3.5">Product</th>
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5">Price</th>
                <th className="py-3 px-3.5">Customer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-xs">
              {recentOrdersData.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3.5 px-3.5 font-bold text-gray-400">{order.id}</td>
                  <td className="py-3.5 px-3.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={order.image}
                        alt={order.product}
                        className="w-8 h-8 rounded-lg object-cover border border-gray-200"
                      />
                      <span className="font-extrabold text-gray-900">{order.product}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3.5 text-gray-500 font-label">{order.date}</td>
                  <td className="py-3.5 px-3.5">
                    <span className="px-3 py-1 rounded-full font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3.5 font-black font-headline text-gray-900">
                    {order.price}
                  </td>
                  <td className="py-3.5 px-3.5 font-medium text-gray-700 font-label">
                    {order.customer}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
