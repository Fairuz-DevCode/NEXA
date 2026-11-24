import { useState, useEffect, useCallback } from 'react';
import { Order } from '../../../types';
import { getOrderHistory, cancelOrder, getOrderDetail, OrderPagination, OrderStatusCounts } from '../services/profileApi';
import { api } from '../../../shared/services/api';

export const useOrderHistory = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(4);
  const [filterStatus, setFilterStatusState] = useState<string>('ALL');
  const [pagination, setPagination] = useState<OrderPagination>({
    total: 0,
    page: 1,
    limit: 4,
    totalPages: 1,
    hasMore: false,
  });
  const [counts, setCounts] = useState<OrderStatusCounts>({
    ALL: 0,
    PENDING: 0,
    PROCESSING: 0,
    SHIPPED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  });

  // Detail Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const fetchOrders = useCallback((targetPage = page, targetStatus = filterStatus, targetLimit = limit) => {
    setLoading(true);
    getOrderHistory({ page: targetPage, status: targetStatus, limit: targetLimit })
      .then((res) => {
        setOrders(res.orders || []);
        setPagination(res.pagination);
        setCounts(res.counts);
      })
      .catch((err) => {
        console.error('Failed to fetch order history:', err);
      })
      .finally(() => setLoading(false));
  }, [page, filterStatus, limit]);

  useEffect(() => {
    fetchOrders(page, filterStatus, limit);
  }, [page, filterStatus, limit, fetchOrders]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || (pagination.totalPages > 0 && newPage > pagination.totalPages)) return;
    setPage(newPage);
  };

  const setFilterStatus = (newStatus: string) => {
    setFilterStatusState(newStatus);
    setPage(1); // Reset to page 1 on filter change
  };

  const handleCancel = async (orderId: number | string) => {
    if (!window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) return;
    try {
      await cancelOrder(orderId);
      fetchOrders(page, filterStatus, limit);
      if (isDetailOpen) setIsDetailOpen(false);
    } catch (err: any) {
      alert('Gagal membatalkan pesanan: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCompleteOrder = async (orderId: number | string) => {
    if (!window.confirm('Konfirmasi bahwa barang pesanan telah Anda terima dengan baik?')) return;
    try {
      await api.patch(`/shippings/order/${orderId}/complete`);
      fetchOrders(page, filterStatus, limit);
      if (isDetailOpen) setIsDetailOpen(false);
      alert('✅ Pesanan selesai! Anda sekarang dapat memberikan ulasan pada produk.');
    } catch (err: any) {
      alert('Gagal menyelesaikan pesanan: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleViewDetail = async (orderId: number | string) => {
    try {
      const detail = await getOrderDetail(orderId);
      setSelectedOrder(detail);
      setIsDetailOpen(true);
    } catch (err: any) {
      alert('Gagal memuat detail pesanan: ' + (err.response?.data?.message || err.message));
    }
  };

  return {
    orders,
    loading,
    page,
    limit,
    pagination,
    counts,
    filterStatus,
    setFilterStatus,
    handlePageChange,
    setLimit,
    selectedOrder,
    isDetailOpen,
    setIsDetailOpen,
    handleCancel,
    handleCompleteOrder,
    handleViewDetail,
  };
};
