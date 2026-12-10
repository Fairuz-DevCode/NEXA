import API from '@/lib/api';
import type { AdminOrderQuery } from '@shared/contracts/order.contract';
import type { UpdateShippingRequest } from '@shared/contracts/shipping.contract';

const unwrapData = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data?.payload ?? res.data) as T;
};

export const adminUpdateShipping = async (
  orderId: number | string,
  payload: UpdateShippingRequest
) => {
  const res = await API.patch(`/shippings/order/${orderId}`, payload);
  return unwrapData(res);
};

export const calculateShippingCost = async (payload: { address_id: number | string; courier: string }) => {
  const res = await API.post('/shippings/calculate', payload);
  return unwrapData(res);
};

export const getShippingDetail = async (orderId: number | string) => {
  const res = await API.get(`/shippings/order/${orderId}`);
  return unwrapData(res);
};

export const confirmOrderReceived = async (orderId: number | string) => {
  const res = await API.patch(`/shippings/order/${orderId}/complete`);
  return unwrapData(res);
};

export const adminGetOrders = async (params?: AdminOrderQuery) => {
  const res = await API.get('/orders/admin/all', { params });
  return unwrapData<any>(res);
};

export const adminUpdateOrderStatus = async (orderId: number | string, status: string) => {
  const res = await API.patch(`/orders/admin/${orderId}/status`, { status });
  return unwrapData(res);
};
