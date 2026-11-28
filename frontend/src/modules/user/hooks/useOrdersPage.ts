import { useState, useEffect, useCallback } from 'react';
import { Order } from '../../../types';
import { getOrderHistory, cancelOrder, getOrderDetail, OrderPagination, OrderStatusCounts } from '../services/userApi';
import { api } from '../../../shared/services/api';
import { useToast } from '../../../shared/components/Toast';

export interface OrderConfirmState {
  isOpen: boolean;
  type: 'complete' | 'cancel' | null;
  orderId: number | string | null;
  loading: boolean;
}

export const useOrdersPage = () => {
  const toast = useToast();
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

  // Modern Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<OrderConfirmState>({
    isOpen: false,
    type: null,
    orderId: null,
    loading: false,
  });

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

  const handleCancel = (orderId: number | string) => {
    setConfirmModal({
      isOpen: true,
      type: 'cancel',
      orderId,
      loading: false,
    });
  };

  const handleCompleteOrder = (orderId: number | string) => {
    setConfirmModal({
      isOpen: true,
      type: 'complete',
      orderId,
      loading: false,
    });
  };

  const closeConfirmModal = () => {
    if (confirmModal.loading) return;
    setConfirmModal({
      isOpen: false,
      type: null,
      orderId: null,
      loading: false,
    });
  };

  const executeConfirmAction = async () => {
    if (!confirmModal.orderId || !confirmModal.type) return;

    const actionType = confirmModal.type;
    const orderId = confirmModal.orderId;

    try {
      setConfirmModal((prev) => ({ ...prev, loading: true }));
      if (actionType === 'complete') {
        await api.patch(`/shippings/order/${orderId}/complete`);
        toast.success('Pesanan selesai! Anda sekarang dapat memberikan ulasan pada produk.');
      } else if (actionType === 'cancel') {
        await cancelOrder(orderId);
        toast.success('Pesanan berhasil dibatalkan.');
      }

      setConfirmModal({ isOpen: false, type: null, orderId: null, loading: false });
      if (isDetailOpen) setIsDetailOpen(false);
      fetchOrders(page, filterStatus, limit);
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || err?.message || 'Gagal memproses aksi pesanan';
      toast.error(errorMsg);
      setConfirmModal({ isOpen: false, type: null, orderId: null, loading: false });
    }
  };

  const handleViewDetail = async (orderId: number | string) => {
    try {
      const detail = await getOrderDetail(orderId);
      setSelectedOrder(detail);
      setIsDetailOpen(true);
    } catch (err: any) {
      toast.error('Gagal memuat detail pesanan: ' + (err.response?.data?.message || err.message));
    }
  };

  const [reviewOrder, setReviewOrder] = useState<any | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const handleReviewOrder = (order: any) => {
    setReviewOrder(order);
    setIsReviewOpen(true);
  };

  const closeReviewModal = () => {
    setIsReviewOpen(false);
    setReviewOrder(null);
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
  };
};
