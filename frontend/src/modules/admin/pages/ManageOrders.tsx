import React from 'react';
import { ShoppingBag, Search } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { useManageOrders } from '../hooks/useManageOrders';
import { ADMIN_ORDER_FILTER_TABS } from '../constants';
import { AdminOrderTableRow } from '../components/AdminOrderTableRow';
import { AdminOrderShippingModal, AdminOrderStatusModal } from '../components/AdminOrderModals';

export const ManageOrders: React.FC = () => {
  const {
    orders,
    totalOrders,
    loading,
    selectedOrderFilter,
    setSelectedOrderFilter,
    searchTerm,
    setSearchTerm,
    isShippingModalOpen,
    setIsShippingModalOpen,
    isStatusModalOpen,
    setIsStatusModalOpen,
    selectedOrder,
    shippingForm,
    setShippingForm,
    statusForm,
    setStatusForm,
    submitting,
    handleOpenShippingModal,
    handleOpenStatusModal,
    handleUpdateShipping,
    handleUpdateStatus,
  } = useManageOrders();

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xl shadow-gray-200/40 mb-8 font-body">
      {/* Header & Status Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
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

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {ADMIN_ORDER_FILTER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedOrderFilter(tab)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
              selectedOrderFilter === tab
                ? 'bg-black text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab === 'Semua' ? 'Semua Pesanan' : tab}
          </button>
        ))}
      </div>

      {/* Orders Table */}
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
                <th className="py-3.5 px-4">NO. ORDER & TANGGAL</th>
                <th className="py-3.5 px-4">PELANGGAN & TUJUAN</th>
                <th className="py-3.5 px-4">ITEM PRODUK</th>
                <th className="py-3.5 px-4">PENGIRIMAN & RESI</th>
                <th className="py-3.5 px-4">STATUS ORDER</th>
                <th className="py-3.5 px-4">TOTAL BIAYA</th>
                <th className="py-3.5 px-4 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {orders.map((order) => (
                <AdminOrderTableRow
                  key={order.id}
                  order={order}
                  onOpenShippingModal={handleOpenShippingModal}
                  onOpenStatusModal={handleOpenStatusModal}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Update Resi */}
      <AdminOrderShippingModal
        isOpen={isShippingModalOpen}
        onClose={() => setIsShippingModalOpen(false)}
        order={selectedOrder}
        form={shippingForm}
        setForm={setShippingForm}
        submitting={submitting}
        onSubmit={handleUpdateShipping}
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
    </div>
  );
};

export default ManageOrders;
