import React, { useState } from 'react';
import {
  Search,
  Bell,
  LayoutDashboard,
  Box,
  ShoppingBasket,
  Tag,
} from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import ManageProduct from './ManageProduct';
import ManageOrders from './ManageOrders';
import ManageDiscount from './ManageDiscount';
import { useAdminDashboard } from '../hooks/useAdminDashboard';
import { DashboardStatCards } from '../components/DashboardStatCards';
import { DashboardSalesCharts } from '../components/DashboardSalesCharts';
import { DashboardRecentAndTop } from '../components/DashboardRecentAndTop';
import { DashboardAuditLogs } from '../components/DashboardAuditLogs';

export const Dashboard: React.FC = () => {
  const { loading, stats } = useAdminDashboard();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'discounts'>('overview');

  if (loading) return <LoadingSpinner text="Memuat Pusat Komando Admin..." />;

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-gray-900 py-6 px-4 sm:px-6 lg:px-8 font-body">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* 1. GLOBAL TOP HEADER NAVBAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-xs">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900">
              Dashboard Overview
            </h1>
            <p className="text-xs text-gray-400 font-label mt-0.5">
              Welcome back! Your streetwear store's performance view
            </p>
          </div>

          {/* Search Bar Input */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search users, orders, products..."
                className="w-full bg-gray-50 border border-gray-100 text-xs font-medium rounded-full pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-gray-700 placeholder-gray-400"
              />
            </div>

            {/* Notification Bell Icon */}
            <button
              type="button"
              className="relative p-2.5 bg-gray-50 hover:bg-gray-100 rounded-full border border-gray-100 text-gray-600 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />
            </button>

            {/* Admin Profile User Badge */}
            <div className="flex items-center gap-3 pl-2 border-l border-gray-100">
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-emerald-600/20">
                FA
              </div>
              <div className="hidden sm:block text-left">
                <h4 className="text-xs font-extrabold text-gray-900 leading-tight">Admin User</h4>
                <p className="text-[10px] text-gray-400 font-label">admin@company.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* TAB CONTROL SECTION FOR OVERVIEW / MANAGEMENT */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>Kelola Produk ({stats.totalProducts})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <ShoppingBasket className="w-4 h-4" />
            <span>Kelola Pesanan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('discounts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'discounts'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Voucher & Diskon</span>
          </button>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Top 4 Stat Cards */}
            <DashboardStatCards />

            {/* Sales Charts */}
            <DashboardSalesCharts />

            {/* Top Products & Recent Orders */}
            <DashboardRecentAndTop />

            {/* Audit Logs */}
            <DashboardAuditLogs />
          </>
        )}

        {activeTab === 'products' && (
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
            <ManageProduct />
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
            <ManageOrders />
          </div>
        )}

        {activeTab === 'discounts' && (
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
            <ManageDiscount />
          </div>
        )}

      </div>
    </div>
  );
};

export default Dashboard;
