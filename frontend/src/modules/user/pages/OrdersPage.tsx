import React from 'react';
import { RefreshCw } from 'lucide-react';
import { useOrdersPage } from '../hooks/useOrdersPage';
import { ORDER_FILTER_TABS } from '../constants';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { ConfirmModal } from '../../../shared/components/ConfirmModal';
import {
  OrderCardItem,
  OrderDetailModal,
  OrderReviewModal,
  OrdersEmptyState,
  OrdersPagination,
} from '../components/orders';

export const OrdersPage: React.FC = () => {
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
    confirmModal,
    closeConfirmModal,
    executeConfirmAction,
    handleCancel,
    handleCompleteOrder,
    handleViewDetail,
    reviewOrder,
    isReviewOpen,
    handleReviewOrder,
    closeReviewModal,
  } = useOrdersPage();

  if (loading && orders.length === 0) {
    return (
      <div className="py-12 flex justify-center items-center">
        <LoadingSpinner text="Memuat daftar pesanan Anda via database index..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Header & Status Filter */}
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
            const count = (counts as any)[tab.id] ?? 0;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-label font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  filterStatus === tab.id
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.label} {count > 0 && <span className="opacity-75">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Daftar Pesanan atau Empty State */}
      {orders.length === 0 ? (
        <OrdersEmptyState filterStatus={filterStatus} />
      ) : (
        <div className="space-y-4">
          {loading && (
            <div className="flex items-center justify-end gap-2 text-xs text-gray-400 font-label animate-pulse pb-1">
              <RefreshCw className="w-3 h-3 animate-spin text-sky-600" />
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
              onReviewOrder={handleReviewOrder}
            />
          ))}

          {/* 3. Database Pagination */}
          <OrdersPagination
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Modal Detail Order */}
      <OrderDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        order={selectedOrder}
        onReviewOrder={handleReviewOrder}
      />

      {/* Modal Ulasan Produk Pesanan Selesai */}
      <OrderReviewModal
        isOpen={isReviewOpen}
        onClose={closeReviewModal}
        order={reviewOrder}
      />

      {/* Modal Konfirmasi Pesanan */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={executeConfirmAction}
        loading={confirmModal.loading}
        variant={confirmModal.type === 'cancel' ? 'danger' : 'info'}
        title={confirmModal.type === 'cancel' ? 'Batalkan Pesanan Ini?' : 'Konfirmasi Pesanan Selesai'}
        message={
          confirmModal.type === 'cancel'
            ? 'Pesanan yang dibatalkan tidak dapat dikembalikan. Stok akan dipulihkan secara otomatis.'
            : 'Pastikan Anda telah menerima pesanan ini dengan baik sebelum menyelesaikan pesanan.'
        }
        confirmText={confirmModal.type === 'cancel' ? 'Ya, Batalkan' : 'Ya, Selesai'}
        cancelText="Tutup"
      />
    </div>
  );
};

export default OrdersPage;
