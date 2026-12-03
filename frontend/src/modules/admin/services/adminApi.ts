import API from '../../../shared/services/api';
import {
  AdminDashboardPayload,
  CategoryRange,
  SalesRange,
  StoreAddressData,
  StoreAddressResponse,
  TopProductsRange,
} from '../../../types';

export * from './adminProductApi';
export * from './adminOrderApi';
export * from './adminVoucherApi';
export * from './adminCustomerApi';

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
