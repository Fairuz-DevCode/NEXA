import API from '@/lib/api';
import { Address, Order } from '@/types';
import type {
  CreateOrderRequest,
  ValidatePromoRequest,
} from '@shared/contracts/order.contract';
import type { CreatePaymentRequest } from '@shared/contracts/payment.contract';

export const getAddresses = async (): Promise<Address[]> => {
  const res = await API.get('/addresses');
  return res.data.payload;
};

export const createAddress = async (payload: Omit<Address, 'id' | 'user_id'>): Promise<Address> => {
  const res = await API.post('/addresses', payload);
  return res.data.payload;
};

export const calculateShippingCost = async (payload: { address_id: number | string; courier: string }) => {
  const res = await API.post('/shippings/calculate', payload);
  return res.data.data;
};

export const createOrder = async (
  payload: Omit<CreateOrderRequest, 'address_id'> & { address_id: number | string }
): Promise<Order> => {
  const res = await API.post('/orders', payload);
  return res.data.data;
};

export const validatePromo = async (payload: ValidatePromoRequest) => {
  const res = await API.post('/orders/validate-promo', payload);
  return res.data.data;
};

export const getUserVouchersAndPoints = async () => {
  const res = await API.get('/users/me/vouchers');
  return res.data.payload || res.data.data;
};

export const createPayment = async (
  payload: Omit<CreatePaymentRequest, 'order_id'> & { order_id: number | string }
) => {
  const res = await API.post('/payments', payload);
  return res.data.data;
};

export const getPaymentStatusByOrder = async (orderId: number | string) => {
  const res = await API.get(`/payments/order/${orderId}`);
  return res.data.data;
};

