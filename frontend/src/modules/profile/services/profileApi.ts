import API from '../../../shared/services/api';
import {
  Address,
  Order,
  User,
  OrderPagination,
  OrderStatusCounts,
  OrderHistoryResult,
} from '../../../types';

export type { OrderPagination, OrderStatusCounts, OrderHistoryResult };

export const getUserProfile = async (): Promise<User> => {
  const res = await API.get('/users/me');
  return res.data.payload;
};

export const updateUserProfile = async (payload: { name?: string; phone?: string }): Promise<User> => {
  const res = await API.patch('/users/me', payload);
  return res.data.payload;
};

export const changePassword = async (payload: { oldPassword?: string; newPassword?: string }) => {
  const res = await API.put('/users/me/change-password', payload);
  return res.data;
};

export const getAddresses = async (): Promise<Address[]> => {
  const res = await API.get('/addresses');
  return res.data.payload;
};

export const createAddress = async (payload: Omit<Address, 'id' | 'user_id'>): Promise<Address> => {
  const res = await API.post('/addresses', payload);
  return res.data.payload;
};

export const deleteAddress = async (id: number | string) => {
  await API.delete(`/addresses/${id}`);
};

export const getOrderHistory = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<OrderHistoryResult> => {
  const res = await API.get('/orders', { params });
  const rawOrders = Array.isArray(res.data.data) ? res.data.data : [];
  const pagination: OrderPagination = res.data.pagination || {
    total: rawOrders.length,
    page: params?.page || 1,
    limit: params?.limit || rawOrders.length || 4,
    totalPages: 1,
    hasMore: false,
  };
  const counts: OrderStatusCounts = res.data.counts || {
    ALL: rawOrders.length,
    PENDING: 0,
    PROCESSING: 0,
    SHIPPED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };
  return {
    orders: rawOrders,
    pagination,
    counts,
  };
};

export const getOrderDetail = async (orderId: number | string): Promise<Order> => {
  const res = await API.get(`/orders/${orderId}`);
  return res.data.data;
};

export const cancelOrder = async (orderId: number | string) => {
  const res = await API.patch(`/orders/${orderId}/cancel`);
  return res.data.data;
};
