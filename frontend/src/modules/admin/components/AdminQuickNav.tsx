import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Box, ShoppingBasket, Tag, Users } from 'lucide-react';
import { AdminGlobalHeader } from './dashboard/AdminGlobalHeader';

const QUICK_NAV_ITEMS = [
  { path: '/admin/dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
  { path: '/admin/products', label: 'Kelola Produk', icon: Box },
  { path: '/admin/orders', label: 'Kelola Pesanan', icon: ShoppingBasket },
  { path: '/admin/discount', label: 'Voucher & Diskon', icon: Tag },
  { path: '/admin/customers', label: 'Pelanggan & Masukan', icon: Users },
];

export const AdminQuickNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="space-y-5 mb-5">
      <AdminGlobalHeader />
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {QUICK_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

