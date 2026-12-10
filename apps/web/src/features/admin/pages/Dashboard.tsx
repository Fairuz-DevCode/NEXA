import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Box,
  ShoppingBasket,
  Tag,
  Users,
  AlertCircle,
} from 'lucide-react';
import LoadingSpinner from '@/systems/ui/LoadingSpinner';
import ManageProduct from './ManageProduct';
import ManageOrders from './ManageOrders';
import ManageDiscount from './ManageDiscount';
import ManageCustomers from './ManageCustomers';
import { useAdminDashboard } from '../hooks/useAdminDashboard';
import {
  DashboardStatCards,
  DashboardSalesCharts,
  DashboardRecentAndTop,
  AdminGlobalHeader,
} from '../components/dashboard';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    dashboard,
    stats,
    loading,
    refreshing,
    error,
    salesRange,
    setSalesRange,
    categoryRange,
    setCategoryRange,
    topRange,
    setTopRange,
    orderStatus,
    setOrderStatus,
    searchQuery,
    setSearchQuery,
    refresh,
    activeTab,
    ordersSubTab,
    isNotifOpen,
    setIsNotifOpen,
    handleTabChange,
    handleOpenOrders,
  } = useAdminDashboard();

  if (loading) return <LoadingSpinner text="Memuat Pusat Komando Admin..." />;

  const notifications = dashboard?.notifications || [];
  const searchResults = dashboard?.searchResults;

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-gray-900 py-6 font-body">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 space-y-5">

        {/* 1. DASHBOARD OVERVIEW HEADER */}
        <AdminGlobalHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
          notifications={notifications}
          onRefresh={refresh}
          refreshing={refreshing}
          isNotifOpen={isNotifOpen}
          setIsNotifOpen={setIsNotifOpen}
          onSelectTab={handleTabChange}
        />

        {/* Error Banner if API request failed */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={refresh}
              className="px-3 py-1 bg-rose-600 text-white rounded-lg font-bold cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* 4 TAB NAVIGASI ADMIN */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleTabChange('overview')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'overview'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('products')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'products'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>Kelola Produk ({stats.totalProducts})</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'orders'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <ShoppingBasket className="w-4 h-4" />
            <span>Kelola Pesanan ({stats.totalOrders})</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('discounts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'discounts'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Voucher & Diskon</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('customers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTab === 'customers'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Pelanggan ({stats?.activeCustomers ?? dashboard?.stats?.activeCustomers ?? 0})</span>
          </button>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Top 4 Stat Cards */}
            <DashboardStatCards
              stats={dashboard.stats}
              onNavigateToCustomers={() => handleTabChange('customers')}
              onNavigateToOrders={handleOpenOrders}
              onNavigateToProducts={() => handleTabChange('products')}
            />

            {/* Sales Charts */}
            <DashboardSalesCharts
              salesChart={dashboard.salesChart}
              salesRange={salesRange}
              onSalesRangeChange={setSalesRange}
              categorySales={dashboard.categorySales}
              categoryRange={categoryRange}
              onCategoryRangeChange={setCategoryRange}
            />

            {/* Top Products & Recent Orders */}
            <DashboardRecentAndTop
              topProducts={dashboard.topProducts.items}
              topRange={topRange}
              onTopRangeChange={setTopRange}
              recentOrders={dashboard.recentOrders}
              orderStatus={orderStatus}
              onOrderStatusChange={setOrderStatus}
              onViewAllProducts={() => navigate('/admin/products')}
              onViewAllOrders={() => navigate('/admin/orders')}
            />
          </>
        )}

        {activeTab === 'products' && <ManageProduct embedded />}

        {activeTab === 'orders' && <ManageOrders embedded defaultSubTab={ordersSubTab} />}

        {activeTab === 'discounts' && <ManageDiscount embedded />}

        {activeTab === 'customers' && <ManageCustomers embedded />}

      </div>
    </div>
  );
};

export default Dashboard;
