import API from '../../../shared/services/api';
import { Product } from '../../../types';
import {
  AdminDashboardPayload,
  CategoryRange,
  SalesRange,
  StoreAddressData,
  StoreAddressResponse,
  TopProductsRange,
} from '../types';
import { VoucherItem } from '../constants';

export const adminCreateProduct = async (formData: FormData): Promise<Product> => {
  const res = await API.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.payload;
};

export const adminUpdateProduct = async (id: number | string, formData: FormData): Promise<Product> => {
  const res = await API.patch(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.payload;
};

export const adminDeleteProduct = async (id: number | string): Promise<void> => {
  await API.delete(`/products/${id}`);
};

export const adminUpdateShipping = async (
  orderId: number | string,
  payload: { courier: string; tracking_number: string; shipping_status: string }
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

export const adminGetOrders = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}) => {
  const res = await API.get('/orders/admin', { params });
  return res.data.data;
};

export const adminUpdateOrderStatus = async (orderId: number | string, status: string) => {
  const res = await API.patch(`/orders/${orderId}/status`, { status });
  return res.data.data;
};

export const adminGetDashboardOverview = async (params?: {
  salesRange?: SalesRange;
  categoryRange?: CategoryRange;
  topRange?: TopProductsRange;
  orderStatus?: string;
  search?: string;
}): Promise<AdminDashboardPayload> => {
  const res = await API.get('/admin/dashboard', { params });
  return res.data.data;
};

export const adminGetAuditLogs = async (params?: {
  page?: number;
  limit?: number;
}): Promise<{ logs: any[]; total: number; page: number; totalPages: number }> => {
  const page = params?.page || 1;
  const limit = params?.limit || 10;
  const offset = (page - 1) * limit;
  const res = await API.get('/admin/audit-logs', { params: { limit, offset, page } });
  const data = res.data.data;
  return {
    logs: Array.isArray(data) ? data : data?.logs || [],
    total: res.data.pagination?.total ?? (Array.isArray(data) ? data.length : data?.total || 0),
    page: res.data.pagination?.page ?? page,
    totalPages: res.data.pagination?.totalPages ?? 1,
  };
};

export const adminExportAuditLogsCsv = async (): Promise<Blob> => {
  const res = await API.get('/admin/audit-logs/export', {
    responseType: 'blob',
  });
  return res.data;
};

export const adminGetVouchers = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<{ vouchers: VoucherItem[]; total: number; page: number; totalPages: number }> => {
  const res = await API.get('/admin/vouchers', { params });
  const data = res.data.data;
  return {
    vouchers: Array.isArray(data) ? data : [],
    total: res.data.pagination?.total ?? (Array.isArray(data) ? data.length : 0),
    page: res.data.pagination?.page ?? 1,
    totalPages: res.data.pagination?.totalPages ?? 1,
  };
};

export const adminCreateVoucher = async (payload: {
  code: string;
  desc: string;
  type: string;
  discount: string;
  quota?: string;
  period?: string;
  min_purchase?: number;
  distribution_type?: string;
  target_user_id?: number | null;
}): Promise<VoucherItem> => {
  const res = await API.post('/admin/vouchers', payload);
  return res.data.data;
};

export const adminToggleVoucher = async (id: number): Promise<VoucherItem> => {
  const res = await API.patch(`/admin/vouchers/${id}/toggle`);
  return res.data.data;
};

export const adminUpdateVoucher = async (
  id: number,
  payload: {
    code?: string;
    desc?: string;
    type?: string;
    discount?: string;
    quota?: string;
    period?: string;
  }
): Promise<VoucherItem> => {
  const res = await API.put(`/admin/vouchers/${id}`, payload);
  return res.data.data;
};

export const adminDeleteVoucher = async (id: number): Promise<void> => {
  await API.delete(`/admin/vouchers/${id}`);
};

export const adminGetStoreAddress = async (): Promise<StoreAddressResponse> => {
  try {
    const res = await API.get('/admin/store-addresses');
    return res.data.data;
  } catch (err: any) {
    if (err?.response?.status === 404) {
      const legacyRes = await API.get('/admin/store-address');
      const legacy = legacyRes.data.data;
      return {
        is_configured: Boolean(legacy?.is_configured),
        address: legacy?.address || null,
        addresses: legacy?.address ? [legacy.address] : [],
      };
    }
    throw err;
  }
};

export const adminUpdateStoreAddress = async (
  payload: StoreAddressData
): Promise<StoreAddressResponse> => {
  const res = await API.put('/admin/store-address', payload);
  const data = res.data.data;
  return {
    is_configured: Boolean(data?.is_configured),
    address: data?.address || null,
    addresses: data?.addresses || (data?.address ? [data.address] : []),
  };
};

export const adminCreateStoreBranch = async (
  payload: StoreAddressData
): Promise<StoreAddressResponse> => {
  const res = await API.post('/admin/store-addresses', payload);
  return res.data.data;
};

export const adminUpdateStoreBranch = async (
  id: number,
  payload: StoreAddressData
): Promise<StoreAddressResponse> => {
  const res = await API.put(`/admin/store-addresses/${id}`, payload);
  return res.data.data;
};

export const adminSetPrimaryStoreBranch = async (
  id: number
): Promise<StoreAddressResponse> => {
  const res = await API.patch(`/admin/store-addresses/${id}/primary`);
  return res.data.data;
};

export const adminToggleStoreBranch = async (
  id: number
): Promise<StoreAddressResponse> => {
  const res = await API.patch(`/admin/store-addresses/${id}/toggle`);
  return res.data.data;
};

export const adminDeleteStoreBranch = async (
  id: number
): Promise<StoreAddressResponse> => {
  const res = await API.delete(`/admin/store-addresses/${id}`);
  return res.data.data;
};

export const adminGetCustomers = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<{ customers: import('../types').CustomerItem[]; total: number; page: number; totalPages: number }> => {
  const res = await API.get('/admin/customers', { params });
  const data = res.data.data;
  return {
    customers: Array.isArray(data) ? data : [],
    total: res.data.pagination?.total ?? (Array.isArray(data) ? data.length : 0),
    page: res.data.pagination?.page ?? 1,
    totalPages: res.data.pagination?.totalPages ?? 1,
  };
};

export const adminGetFeedbacks = async (params?: {
  page?: number;
  limit?: number;
  category?: string;
}): Promise<{
  feedbacks: import('../types').FeedbackItem[];
  total: number;
  page: number;
  totalPages: number;
  stats?: { totalFeedback: number; averageRating: string };
}> => {
  const res = await API.get('/admin/feedbacks', { params });
  const data = res.data.data;
  return {
    feedbacks: Array.isArray(data) ? data : [],
    total: res.data.pagination?.total ?? (Array.isArray(data) ? data.length : 0),
    page: res.data.pagination?.page ?? 1,
    totalPages: res.data.pagination?.totalPages ?? 1,
    stats: res.data.stats,
  };
};
