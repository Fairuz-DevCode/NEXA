import React from 'react';
import { ShoppingBag, Search, Truck, ReceiptText } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useManageOrders } from '../hooks/useManageOrders';
import { ADMIN_ORDER_FILTER_TABS, ADMIN_LOGISTICS_TABLE_COLUMNS } from '../constants';
import {
  AdminOrderTableRow,
  AdminOrderFinanceTable,
  AdminOrderStatusModal,
  AdminOrderFinanceModal,
} from '../components/order';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { AdminPagination } from '../components/AdminPagination';

interface ManageOrdersProps {
  embedded?: boolean;
  defaultSubTab?: 'logistics' | 'finance';
}

export const ManageOrders: React.FC<ManageOrdersProps> = ({ embedded = false, defaultSubTab }) => {
  const {
    activeSubTab,
    handleSubTabChange,
    orders,
    totalOrders,
    page,
    setPage,
    limit,
    totalPages,
    loading,
    selectedOrderFilter,
    setSelectedOrderFilter,
    searchTerm,
    setSearchTerm,
    isStatusModalOpen,
    setIsStatusModalOpen,
    isFinanceModalOpen,
    setIsFinanceModalOpen,
    selectedOrder,
    financeOrder,
    statusForm,
    setStatusForm,
    submitting,
    handleOpenStatusModal,
    handleOpenFinanceModal,
    handleUpdateStatus,
    handleQuickStatusChange,
  } = useManageOrders(defaultSubTab);

  const pageContent = (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xl shadow-gray-200/40 mb-8 font-body">
      {/* Header & Status Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5 pb-5 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-black" />
            <h2 className="text-xl font-extrabold font-headline text-gray-900">
              Manajemen Pesanan & Logistik ({totalOrders})
            </h2>
          </div>
          <p className="text-xs text-gray-500 font-label mt-1">
            Pantau semua transaksi pelanggan, verifikasi status pembayaran, dan perbarui nomor resi pengiriman.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full lg:w-64">
          <input
            type="text"
            placeholder="Cari order, pelanggan, resi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none font-body"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Navigasi Sub-Tab: Logistik & Pengiriman vs Rekap Keuangan */}
      <div className="flex items-center gap-2 mb-5 p-1 bg-gray-100/80 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => handleSubTabChange('logistics')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'logistics'
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Fulfillment & Logistik ({totalOrders})</span>
        </button>
        <button
          type="button"
          onClick={() => handleSubTabChange('finance')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'finance'
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          <ReceiptText className="w-3.5 h-3.5" />
          <span>Finansial & Setoran Toko</span>
        </button>
      </div>

      {activeSubTab === 'logistics' ? (
        <>
          {/* Quick Filter Tabs Status Pesanan */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {ADMIN_ORDER_FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedOrderFilter(tab)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
                  selectedOrderFilter === tab
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab === 'Semua' ? 'Semua Status' : tab}
              </button>
            ))}
          </div>

          {/* Table Area */}
          {loading ? (
            <LoadingSpinner text="Memuat daftar pesanan..." />
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <ShoppingBag className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p className="font-bold text-sm">Tidak ada pesanan ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-left text-xs font-body border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
                    {ADMIN_LOGISTICS_TABLE_COLUMNS.map((col, idx) => (
                      <th
                        key={idx}
                        className={`py-3.5 px-4 whitespace-nowrap ${
                          col.align === 'center' ? 'text-center' : 'text-left'
                        } ${col.className || ''}`}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {orders.map((order, idx) => (
                    <AdminOrderTableRow
                      key={order.id}
                      order={order}
                      rowNumber={(page - 1) * limit + idx + 1}
                      onOpenStatusModal={handleOpenStatusModal}
                      onOpenFinanceModal={handleOpenFinanceModal}
                      onQuickStatusChange={handleQuickStatusChange}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        /* Sub-Tab Finansial & Promo */
        loading ? (
          <LoadingSpinner text="Memuat rekap finansial pesanan..." />
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <ShoppingBag className="w-12 h-12 mx-auto text-gray-300 mb-2" />
            <p className="font-bold text-sm">Tidak ada transaksi ditemukan</p>
          </div>
        ) : (
          <AdminOrderFinanceTable
            orders={orders}
            page={page}
            limit={limit}
            onOpenFinanceModal={handleOpenFinanceModal}
          />
        )
      )}

      {/* Pagination Terindeks Halaman (Server-side Page Indexing) */}
      <AdminPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={totalOrders}
        itemsPerPage={limit}
        onPageChange={setPage}
        label="pesanan"
      />

      {/* Modal Ubah Status Order */}
      <AdminOrderStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        order={selectedOrder}
        status={statusForm}
        setStatus={setStatusForm}
        submitting={submitting}
        onSubmit={handleUpdateStatus}
      />

      {/* Modal Rincian Keuangan & Rekap Setoran Kurir */}
      <AdminOrderFinanceModal
        isOpen={isFinanceModalOpen}
        onClose={() => setIsFinanceModalOpen(false)}
        order={financeOrder}
      />
    </div>
  );

  if (embedded) {
    return pageContent;
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-gray-900 py-6 font-body">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        <AdminQuickNav />
        {pageContent}
      </div>
    </div>
  );
};

export default ManageOrders;
