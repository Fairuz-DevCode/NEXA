import API from '@/lib/api';
import type { AdminOrderQuery } from '@shared/contracts/order.contract';
import type { UpdateShippingRequest } from '@shared/contracts/shipping.contract';

export const adminUpdateShipping = async (
  orderId: number | string,
  payload: UpdateShippingRequest
) => {
  const res = await API.patch(`/shippings/order/${orderId}`, payload);
  return res.data.data;
};

export const calculateShippingCost = async (payload: { address_id: number | string; courier: string }) => {
  const res = await API.post('/shippings/calculate', payload);
  return res.data.data;
};

export const getShippingDetail = async (orderId: number | string) => {
  const res = await API.get(`/shippings/order/${orderId}`);
  return res.data.data;
};

export const confirmOrderReceived = async (orderId: number | string) => {
  const res = await API.patch(`/shippings/order/${orderId}/complete`);
  return res.data.data;
};

export const adminGetOrders = async (params?: AdminOrderQuery) => {
  const res = await API.get('/orders/admin', { params });
  return res.data.data;
};

export const adminUpdateOrderStatus = async (orderId: number | string, status: string) => {
  const res = await API.patch(`/orders/${orderId}/status`, { status });
  return res.data.data;
};
