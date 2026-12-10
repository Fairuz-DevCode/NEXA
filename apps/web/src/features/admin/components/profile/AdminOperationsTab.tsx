import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  ShoppingBasket,
  Tag,
} from 'lucide-react';
import { adminGetDashboardOverview } from '../../api/adminApi';

const SHORTCUTS = [
  {
    label: 'Dashboard Overview',
    desc: 'Pantau KPI, grafik penjualan, dan statistik real-time',
    path: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Manage Produk',
    desc: 'Kelola katalog produk, harga, foto, dan stok varian',
    path: '/admin/products',
    icon: Box,
  },
  {
    label: 'Manage Pesanan',
    desc: 'Verifikasi status order dan perbarui nomor resi',
    path: '/admin/orders',
    icon: ShoppingBasket,
  },
  {
    label: 'Manage Discount',
    desc: 'Atur kampanye voucher dan kuota promo toko',
    path: '/admin/discount',
    icon: Tag,
  },
];

export const AdminOperationsTab: React.FC = () => {
  const navigate = useNavigate();
  const [loadingOperations, setLoadingOperations] = useState(true);
  const [storeSummary, setStoreSummary] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    activeCustomers: 0,
  });

  useEffect(() => {
    let mounted = true;
    setLoadingOperations(true);
    adminGetDashboardOverview()
      .then((data) => {
        if (!mounted) return;
        setStoreSummary({
          totalProducts: data?.stats?.totalProducts ?? 0,
          totalOrders: data?.stats?.totalOrders ?? 0,
          totalRevenue: data?.stats?.totalRevenue ?? 0,
          activeCustomers: data?.stats?.activeCustomers ?? 0,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingOperations(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-gray-100">
        <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
          Store Operations
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Ringkasan kendali toko real-time dan akses cepat ke modul manajemen admin.
        </p>
      </div>

      {loadingOperations ? (
        <div className="py-10 flex items-center justify-center text-gray-400 text-xs gap-2">
          <Loader2 size={16} className="animate-spin text-sky-500" />
          <span>Memuat status operasional toko...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
              <p className="text-[11px] text-gray-400 font-bold">Total Revenue</p>
              <p className="text-base font-black text-gray-900 mt-1">
                Rp {storeSummary.totalRevenue.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
              <p className="text-[11px] text-gray-400 font-bold">Total Orders</p>
              <p className="text-base font-black text-gray-900 mt-1">
                {storeSummary.totalOrders}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
              <p className="text-[11px] text-gray-400 font-bold">Total Produk</p>
              <p className="text-base font-black text-gray-900 mt-1">
                {storeSummary.totalProducts}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50/70">
              <p className="text-[11px] text-gray-400 font-bold">Pelanggan Aktif</p>
              <p className="text-base font-black text-gray-900 mt-1">
                {storeSummary.activeCustomers}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-extrabold text-gray-900 font-headline uppercase tracking-wider">
              Akses Cepat Modul Admin
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SHORTCUTS.map((shortcut) => {
                const SIcon = shortcut.icon;
                return (
                  <button
                    key={shortcut.path}
                    type="button"
                    onClick={() => navigate(shortcut.path)}
                    className="p-4 rounded-2xl border border-gray-200/80 bg-white hover:border-sky-300 hover:bg-sky-50/40 transition flex items-start justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                        <SIcon size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-gray-900">{shortcut.label}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">{shortcut.desc}</p>
                      </div>
                    </div>
                    <ExternalLink size={14} className="text-gray-400 shrink-0 mt-1" />
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
