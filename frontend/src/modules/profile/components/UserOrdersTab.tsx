import React from 'react';
import {
  ShoppingBag,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useOrderHistory } from '../hooks/useOrderHistory';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { ORDER_FILTER_TABS } from '../constants';
import { OrderCardItem } from './OrderCardItem';
import { OrderDetailModal } from './OrderDetailModal';

export const UserOrdersTab: React.FC = () => {
  const {
    orders,
    loading,
    page,
    pagination,
    counts,
    filterStatus,
    setFilterStatus,
    handlePageChange,
    selectedOrder,
    isDetailOpen,
    setIsDetailOpen,
    handleCancel,
    handleCompleteOrder,
    handleViewDetail,
  } = useOrderHistory();

  if (loading && orders.length === 0) {
    return (
      <div className="py-12 flex justify-center items-center">
        <LoadingSpinner text="Memuat daftar pesanan Anda via database index..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="border-b border-gray-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold font-headline text-gray-900">
              Pesanan Saya
            </h2>
            <p className="text-xs text-gray-500 font-label mt-0.5">
              Kelola dan pantau seluruh transaksi belanja streetwear Anda
            </p>
          </div>
          <span className="text-xs font-label font-bold bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
            Total {pagination.total} Pesanan
          </span>
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {ORDER_FILTER_TABS.map((tab) => {
            const count = counts[tab.id as keyof typeof counts] ?? 0;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-label font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  filterStatus === tab.id
                    ? 'bg-black text-white shadow-2xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.label} {count > 0 && <span className="opacity-75">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="py-14 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4 text-gray-400">
            <ShoppingBag size={28} />
          </div>
          <h3 className="text-sm font-bold font-headline text-gray-900 mb-1">
            Tidak ada pesanan ditemukan
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mb-5 font-body">
            {filterStatus === 'ALL'
              ? 'Anda belum pernah membuat transaksi pesanan. Jelajahi katalog sekarang!'
              : 'Tidak ada transaksi dengan status ini.'}
          </p>
          <a
            href="/product"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black text-white text-xs font-label font-bold hover:bg-gray-800 transition-colors"
          >
            <span>Mulai Belanja</span>
            <ChevronRight size={14} />
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {loading && (
            <div className="flex items-center justify-end gap-2 text-xs text-gray-400 font-label animate-pulse pb-1">
              <RefreshCw className="w-3 h-3 animate-spin text-blue-600" />
              <span>Memuat halaman {page}...</span>
            </div>
          )}

          {orders.map((order: any) => (
            <OrderCardItem
              key={order.id}
              order={order}
              onViewDetail={handleViewDetail}
              onCompleteOrder={handleCompleteOrder}
              onCancel={handleCancel}
            />
          ))}

          {/* Database Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 mt-4 border-t border-gray-100 font-label">
              <div className="text-xs text-gray-500">
                Menampilkan{' '}
                <span className="font-bold text-gray-900">
                  {(pagination.page - 1) * pagination.limit + 1}
                </span>{' '}
                -{' '}
                <span className="font-bold text-gray-900">
                  {Math.min(pagination.page * pagination.limit, pagination.total)}
                </span>{' '}
                dari{' '}
                <span className="font-bold text-gray-900">{pagination.total}</span> pesanan
              </div>

              {/* Indexed Page Numbers */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    pagination.page <= 1
                      ? 'border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50/50'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer bg-white shadow-2xs'
                  }`}
                >
                  <ChevronLeft size={14} />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => {
                    if (
                      pagination.totalPages > 7 &&
                      p !== 1 &&
                      p !== pagination.totalPages &&
                      Math.abs(p - pagination.page) > 1
                    ) {
                      if (p === 2 || p === pagination.totalPages - 1) {
                        return (
                          <span key={p} className="px-1 text-gray-400 text-xs">
                            ...
                          </span>
                        );
                      }
                      return null;
                    }

                    const isActive = p === pagination.page;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePageChange(p)}
                        className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          isActive
                            ? 'bg-black text-white shadow-xs scale-105'
                            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200/80 hover:border-gray-300'
                        }`}
                        title={`Buka halaman ${p} via database indexing`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    pagination.page >= pagination.totalPages
                      ? 'border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50/50'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer bg-white shadow-2xs'
                  }`}
                >
                  <span className="hidden sm:inline">Selanjutnya</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal Detail Order */}
      <OrderDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        order={selectedOrder}
      />
    </div>
  );
};
