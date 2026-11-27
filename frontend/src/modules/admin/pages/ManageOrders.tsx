import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShoppingBag, Search, Truck, ReceiptText } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useManageOrders } from '../hooks/useManageOrders';
import { ADMIN_ORDER_FILTER_TABS } from '../constants';
import { AdminOrderTableRow } from '../components/AdminOrderTableRow';
import { AdminOrderFinanceTable } from '../components/AdminOrderFinanceTable';
import { AdminOrderStatusModal, AdminOrderFinanceModal } from '../components/AdminOrderModals';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { AdminPagination } from '../components/AdminPagination';

interface ManageOrdersProps {
  embedded?: boolean;
  defaultSubTab?: 'logistics' | 'finance';
}

export const ManageOrders: React.FC<ManageOrdersProps> = ({ embedded = false, defaultSubTab }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get('tab') as 'logistics' | 'finance' | null;

  const {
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
    selectedOrder,
    statusForm,
    setStatusForm,
    submitting,
    handleOpenStatusModal,
    handleUpdateStatus,
    handleQuickStatusChange,
  } = useManageOrders();

  const [financeOrder, setFinanceOrder] = useState<any>(null);
  const [isFinanceModalOpen, setIsFinanceModalOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'logistics' | 'finance'>(
    defaultSubTab || (urlTab === 'finance' ? 'finance' : 'logistics')
  );

  useEffect(() => {
    if (defaultSubTab) {
      setActiveSubTab(defaultSubTab);
    } else if (urlTab) {
      setActiveSubTab(urlTab === 'finance' ? 'finance' : 'logistics');
    }
  }, [defaultSubTab, urlTab]);

  const handleSubTabChange = (tab: 'logistics' | 'finance') => {
    setActiveSubTab(tab);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (tab === 'finance') {
        next.set('tab', 'finance');
      } else {
        next.delete('tab');
      }
      return next;
    });
  };

  const handleOpenFinanceModal = (order: any) => {
    setFinanceOrder(order);
    setIsFinanceModalOpen(true);
  };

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
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Sub-Tab Navigation (Konsep A: Pemisahan Operasional vs Finansial) */}
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => handleSubTabChange('logistics')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-headline transition cursor-pointer ${
            activeSubTab === 'logistics'
              ? 'bg-gray-900 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Truck size={14} />
          <span>Operasional & Pengiriman</span>
          <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full font-mono">
            {totalOrders}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSubTabChange('finance')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-headline transition cursor-pointer ${
            activeSubTab === 'finance'
              ? 'bg-gray-900 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <ReceiptText size={14} />
          <span>Rekap Finansial & Promo</span>
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-mono font-bold">
            Keuangan
          </span>
        </button>
      </div>

      {activeSubTab === 'logistics' ? (
        <>
          {/* Status Filter Tabs untuk Operasional */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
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
                {tab === 'Semua' ? 'Semua Pesanan' : tab}
              </button>
            ))}
          </div>

          {/* Logistics Orders Table */}
          {loading ? (
            <LoadingSpinner text="Memuat daftar pesanan..." />
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <ShoppingBag className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p className="font-bold text-sm">Tidak ada pesanan ditemukan</p>
              <p className="text-xs text-gray-400">Coba ubah filter atau kata kunci pencarian Anda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-left text-xs font-body border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
                    <th className="py-3.5 px-3 text-center whitespace-nowrap w-12 font-bold text-gray-500">NO</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">NO. ORDER & TANGGAL</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">PELANGGAN & TUJUAN</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">PRODUK</th>
                    <th className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-200/80 min-w-[70px]">ITEMS</th>
                    <th className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-200/80 min-w-[70px]">VARIANTS</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">PENGIRIMAN & RESI</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">STATUS ORDER</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80 min-w-[130px]">TOTAL BIAYA</th>
                    <th className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-200/80 min-w-[85px]">SETUJUI</th>
                    <th className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-200/80 min-w-[85px]">BATALKAN</th>
                    <th className="py-3.5 px-3 text-center whitespace-nowrap border-l border-gray-200/80 min-w-[80px]">STATUS</th>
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
