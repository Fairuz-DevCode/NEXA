import React, { useState } from 'react';
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  RefreshCw,
  Eye,
  Star,
  Printer,
  ExternalLink,
  ChevronRight,
  ShoppingBag,
} from 'lucide-react';
import { useOrderHistory } from '../hooks/useOrderHistory';
import { getImageUrl } from '../../../shared/utils/imageUrl';
import Modal from '../../../shared/components/Modal';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';

export const UserOrdersTab: React.FC = () => {
  const {
    orders,
    loading,
    selectedOrder,
    isDetailOpen,
    setIsDetailOpen,
    handleCancel,
    handleCompleteOrder,
    handleViewDetail,
  } = useOrderHistory();

  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const getStatusBadge = (status: string) => {
    const s = (status || '').toUpperCase();
    switch (s) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-label font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-600" /> Menunggu Pembayaran
          </span>
        );
      case 'PAID':
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-label font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin" /> Sedang Diproses
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-label font-bold px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
            <Truck className="w-3.5 h-3.5 text-purple-600" /> Dalam Pengiriman
          </span>
        );
      case 'COMPLETED':
      case 'DELIVERED':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-label font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Selesai
          </span>
        );
      case 'CANCELLED':
      case 'CANCEL':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-label font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" /> Dibatalkan
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-label font-bold px-3 py-1 rounded-full bg-gray-100 text-gray-700">
            {s}
          </span>
        );
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filterStatus === 'ALL') return true;
    const s = (order.status || '').toUpperCase();
    if (filterStatus === 'PENDING') return s === 'PENDING';
    if (filterStatus === 'PROCESSING') return s === 'PAID' || s === 'PROCESSING';
    if (filterStatus === 'SHIPPED') return s === 'SHIPPED';
    if (filterStatus === 'COMPLETED') return s === 'COMPLETED' || s === 'DELIVERED';
    if (filterStatus === 'CANCELLED') return s === 'CANCELLED' || s === 'CANCEL';
    return true;
  });

  const filterTabs = [
    { id: 'ALL', label: 'Semua Pesanan' },
    { id: 'PENDING', label: 'Belum Bayar' },
    { id: 'PROCESSING', label: 'Diproses' },
    { id: 'SHIPPED', label: 'Dikirim' },
    { id: 'COMPLETED', label: 'Selesai' },
    { id: 'CANCELLED', label: 'Dibatalkan' },
  ];

  if (loading) {
    return (
      <div className="py-12 flex justify-center items-center">
        <LoadingSpinner text="Memuat daftar pesanan Anda..." />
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
            Total {orders.length} Pesanan
          </span>
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {filterTabs.map((tab) => {
            const count =
              tab.id === 'ALL'
                ? orders.length
                : orders.filter((o) => {
                    const s = (o.status || '').toUpperCase();
                    if (tab.id === 'PENDING') return s === 'PENDING';
                    if (tab.id === 'PROCESSING') return s === 'PAID' || s === 'PROCESSING';
                    if (tab.id === 'SHIPPED') return s === 'SHIPPED';
                    if (tab.id === 'COMPLETED') return s === 'COMPLETED' || s === 'DELIVERED';
                    if (tab.id === 'CANCELLED') return s === 'CANCELLED' || s === 'CANCEL';
                    return false;
                  }).length;

            return (
              <button
                key={tab.id}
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
      {filteredOrders.length === 0 ? (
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
          {filteredOrders.map((order: any) => {
            const items = order.items || order.OrderItems || [];
            const totalAmount = Number(order.total_amount || order.total_price || 0);
            const orderDate = new Date(order.created_at || order.createdAt || Date.now()).toLocaleDateString(
              'id-ID',
              {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }
            );

            const isPaidOrShipped = ['PAID', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'DELIVERED'].includes(
              (order.status || '').toUpperCase()
            );

            return (
              <div
                key={order.id}
                className="border border-gray-200 rounded-2xl p-5 hover:border-gray-400 hover:shadow-xs transition-all bg-white"
              >
                {/* Order Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-label font-extrabold text-gray-900 bg-gray-100 px-2.5 py-1 rounded-lg">
                      {order.order_number || `#${order.id}`}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500 font-label">{orderDate}</span>
                  </div>
                  <div>{getStatusBadge(order.status)}</div>
                </div>

                {/* Products List Preview */}
                <div className="space-y-3 mb-4">
                  {items.slice(0, 3).map((item: any) => (
                    <div key={item.id} className="flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-100">
                        <img
                          src={getImageUrl(item.img_url || item.product_img_url || item.Product?.img_url || '')}
                          alt={item.product_name || 'Produk'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-gray-900 truncate">
                          {item.product_name || item.Product?.name || 'Streetwear Item'}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          {item.size && (
                            <span className="text-[11px] font-label font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                              Size {item.size}
                            </span>
                          )}
                          <span className="text-[11px] text-gray-500 font-label">
                            {item.quantity} x Rp {Number(item.price || item.price_at_purchase || 0).toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {items.length > 3 && (
                    <p className="text-xs text-gray-400 italic pl-1">
                      +{items.length - 3} produk lainnya...
                    </p>
                  )}
                </div>

                {/* Footer / Action Buttons */}
                <div className="flex flex-wrap items-center justify-between border-t border-gray-100 pt-3 gap-3">
                  <div>
                    <span className="text-[11px] text-gray-400 block font-label uppercase tracking-wider">
                      Total Pesanan
                    </span>
                    <span className="text-base font-extrabold font-headline text-gray-900">
                      Rp {totalAmount.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Tombol Cetak Resi Biteship */}
                    {isPaidOrShipped && (
                      <a
                        href={`http://localhost:5001/api/shippings/order/${order.id}/label`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-xl border border-blue-200 text-blue-700 bg-blue-50/50 hover:bg-blue-100 text-xs font-label font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Buka dan Cetak Label Pengiriman Biteship Thermal"
                      >
                        <Printer size={13} />
                        <span>Cetak Resi</span>
                      </a>
                    )}

                    {/* Tombol Detail Pesanan */}
                    <button
                      onClick={() => handleViewDetail(order.id)}
                      className="px-3 py-1.5 rounded-xl border border-gray-300 text-xs font-label font-bold text-gray-700 hover:border-black hover:text-black flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>Detail</span>
                    </button>

                    {/* Tombol Selesai (Jika sedang dikirim) */}
                    {(order.status || '').toUpperCase() === 'SHIPPED' && (
                      <button
                        onClick={() => handleCompleteOrder(order.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-label font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <CheckCircle2 size={13} />
                        <span>Pesanan Diterima</span>
                      </button>
                    )}

                    {/* Tombol Batalkan (Jika masih pending) */}
                    {(order.status || '').toUpperCase() === 'PENDING' && (
                      <button
                        onClick={() => handleCancel(order.id)}
                        className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-label font-bold transition-colors cursor-pointer"
                      >
                        Batalkan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Detail Order */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`Rincian Pesanan #${selectedOrder?.order_number || selectedOrder?.id}`}
      >
        {selectedOrder && (
          <div className="space-y-4 font-body text-xs">
            {/* Status & Info Bar */}
            <div className="flex justify-between items-center bg-gray-50 p-3.5 rounded-xl border border-gray-100">
              <div>
                <span className="text-[11px] text-gray-500 block uppercase font-label">Status Transaksi</span>
                <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-gray-500 block uppercase font-label">Waktu Pemesanan</span>
                <span className="font-bold text-gray-900 font-label">
                  {new Date((selectedOrder as any).created_at || (selectedOrder as any).createdAt || Date.now()).toLocaleDateString(
                    'id-ID',
                    {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }
                  )}
                </span>
              </div>
            </div>

            {/* Ekspedisi & Resi */}
            {(selectedOrder as any).shipping && (
              <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-xl space-y-1">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5 text-purple-900 font-bold">
                    <Truck size={14} />
                    <span>Ekspedisi: {(selectedOrder as any).shipping.courier?.toUpperCase() || 'JNE / SiCepat'}</span>
                  </div>
                  <a
                    href={`http://localhost:5001/api/shippings/order/${selectedOrder.id}/label`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-purple-700 hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <Printer size={12} /> Cetak Resi
                  </a>
                </div>
                {(selectedOrder as any).shipping.tracking_number && (
                  <p className="text-[11px] text-gray-600 font-mono">
                    No. Resi: <strong className="text-gray-900">{(selectedOrder as any).shipping.tracking_number}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Daftar Produk */}
            <div>
              <h4 className="font-bold text-gray-900 mb-2 font-headline uppercase text-[11px] tracking-wider text-gray-500">
                Item Produk
              </h4>
              <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                {(((selectedOrder as any).items || (selectedOrder as any).OrderItems || []) as any[]).map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                        <img
                          src={getImageUrl(item.img_url || item.Product?.img_url || '')}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-xs line-clamp-1">
                          {item.product_name || item.Product?.name}
                        </p>
                        <p className="text-gray-500 text-[11px]">
                          {item.quantity} x Rp {Number(item.price || item.price_at_purchase || 0).toLocaleString('id-ID')}
                          {item.size ? ` (Size: ${item.size})` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-gray-900 text-xs font-label">
                      Rp {(Number(item.price || item.price_at_purchase || 0) * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alamat Pengiriman */}
            {(selectedOrder as any).address && (
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <h4 className="font-bold text-gray-900 mb-1 font-headline uppercase text-[11px] text-gray-500">
                  Alamat Pengiriman
                </h4>
                <p className="text-gray-800 text-xs">
                  <strong>{(selectedOrder as any).address.label || 'Penerima'}</strong> - {(selectedOrder as any).address.phone}
                </p>
                <p className="text-gray-600 text-xs mt-0.5">
                  {(selectedOrder as any).address.street_address}, {(selectedOrder as any).address.city},{' '}
                  {(selectedOrder as any).address.postal_code}
                </p>
              </div>
            )}

            {/* Total Rincian */}
            <div className="border-t border-gray-100 pt-3 space-y-1.5">
              <div className="flex justify-between text-gray-600">
                <span>Ongkos Kirim</span>
                <span>
                  {(selectedOrder as any).shipping_cost
                    ? `Rp ${Number((selectedOrder as any).shipping_cost).toLocaleString('id-ID')}`
                    : 'Gratis'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold pt-1.5 border-t border-gray-100">
                <span>Total Pembayaran</span>
                <span className="text-emerald-600 font-headline text-base">
                  Rp {Number((selectedOrder as any).total_amount || selectedOrder.total_price || 0).toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
