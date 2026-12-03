import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminGetOrders, adminUpdateShipping, adminUpdateOrderStatus } from '../services/adminApi';

export const useManageOrders = (defaultSubTab?: 'logistics' | 'finance') => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get('tab') as 'logistics' | 'finance' | null;

  const [activeSubTab, setActiveSubTab] = useState<'logistics' | 'finance'>(
    defaultSubTab || (urlTab === 'finance' ? 'finance' : 'logistics')
  );

  const [orders, setOrders] = useState<any[]>([]);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [selectedOrderFilter, setSelectedOrderFilter] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');

  const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isFinanceModalOpen, setIsFinanceModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [financeOrder, setFinanceOrder] = useState<any>(null);

  const [shippingForm, setShippingForm] = useState({
    courier: 'JNE',
    tracking_number: '',
    shipping_status: 'SHIPPED',
  });
  const [statusForm, setStatusForm] = useState('pending');
  const [submitting, setSubmitting] = useState(false);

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

  const mapFilterToStatus = (filter: string) => {
    switch (filter) {
      case 'Pending':
        return 'pending';
      case 'Paid':
        return 'paid';
      case 'Packing':
        return 'packing';
      case 'Shipped':
        return 'shipped';
      case 'Completed':
        return 'completed';
      case 'Cancel':
        return 'cancel';
      default:
        return undefined;
    }
  };

  const loadOrders = useCallback(() => {
    setLoading(true);
    const status = mapFilterToStatus(selectedOrderFilter);
    adminGetOrders({ page, limit, status, search: searchTerm.trim() || undefined })
      .then((data) => {
        if (data && data.orders) {
          setOrders(data.orders);
          setTotalOrders(data.total || 0);
          setTotalPages(data.totalPages || Math.max(1, Math.ceil((data.total || 0) / limit)));
        } else {
          setOrders([]);
          setTotalOrders(0);
          setTotalPages(1);
        }
      })
      .catch((err) => {
        console.error('Failed to load admin orders:', err);
        setOrders([]);
        setTotalOrders(0);
        setTotalPages(1);
      })
      .finally(() => setLoading(false));
  }, [page, limit, selectedOrderFilter, searchTerm]);

  const handleFilterChange = (filter: string) => {
    setSelectedOrderFilter(filter);
    setPage(1);
  };

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setPage(1);
  };

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleOpenShippingModal = (order: any) => {
    setSelectedOrder(order);
    setShippingForm({
      courier: order.courier_name || 'JNE Regular',
      tracking_number: order.tracking_number || '',
      shipping_status: (order.shipping_status || 'SHIPPED').toUpperCase(),
    });
    setIsShippingModalOpen(true);
  };

  const handleOpenStatusModal = (order: any) => {
    setSelectedOrder(order);
    setStatusForm(order.status || 'pending');
    setIsStatusModalOpen(true);
  };

  const handleOpenFinanceModal = (order: any) => {
    setFinanceOrder(order);
    setIsFinanceModalOpen(true);
  };

  const handleUpdateShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setSubmitting(true);
      await adminUpdateShipping(selectedOrder.id, {
        courier: shippingForm.courier,
        tracking_number: shippingForm.tracking_number,
        shipping_status: shippingForm.shipping_status.toLowerCase(),
      });
      setIsShippingModalOpen(false);
      loadOrders();
    } catch (err: any) {
      alert('Gagal memperbarui resi: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setSubmitting(true);
      await adminUpdateOrderStatus(selectedOrder.id, statusForm);
      setIsStatusModalOpen(false);
      loadOrders();
    } catch (err: any) {
      alert('Gagal memperbarui status order: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (orderId: number, newStatus: string) => {
    try {
      setSubmitting(true);
      await adminUpdateOrderStatus(orderId, newStatus);
      loadOrders();
    } catch (err: any) {
      alert('Gagal memperbarui status: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    activeSubTab,
    setActiveSubTab,
    handleSubTabChange,
    orders,
    totalOrders,
    loading,
    selectedOrderFilter,
    setSelectedOrderFilter: handleFilterChange,
    searchTerm,
    setSearchTerm: handleSearchChange,
    page,
    setPage,
    limit,
    totalPages,
    isShippingModalOpen,
    setIsShippingModalOpen,
    isStatusModalOpen,
    setIsStatusModalOpen,
    isFinanceModalOpen,
    setIsFinanceModalOpen,
    selectedOrder,
    financeOrder,
    shippingForm,
    setShippingForm,
    statusForm,
    setStatusForm,
    submitting,
    handleOpenShippingModal,
    handleOpenStatusModal,
    handleOpenFinanceModal,
    handleUpdateShipping,
    handleUpdateStatus,
    handleQuickStatusChange,
    loadOrders,
  };
};

export default useManageOrders;
