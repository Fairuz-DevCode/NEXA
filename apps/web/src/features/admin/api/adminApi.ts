import API from '@/lib/api';
import type { DashboardQuery, PaginationQuery } from '@shared/contracts/admin.contract';
import {
  AdminDashboardPayload,
  CategoryRange,
  SalesRange,
  StoreAddressData,
  StoreAddressResponse,
  TopProductsRange,
} from '@/types';

export * from './adminProductApi';
export * from './adminOrderApi';
export * from './adminVoucherApi';
export * from './adminCustomerApi';

const unwrapData = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data?.payload ?? res.data) as T;
};

export const adminGetDashboardOverview = async (
  params?: DashboardQuery
): Promise<AdminDashboardPayload> => {
  const res = await API.get('/admin/dashboard', { params });
  return unwrapData<AdminDashboardPayload>(res);
};

export const adminGetAuditLogs = async (
  params?: Pick<PaginationQuery, 'page' | 'limit'>
): Promise<{ logs: any[]; total: number; page: number; totalPages: number }> => {
  const page = params?.page || 1;
  const limit = params?.limit || 10;
  const offset = (page - 1) * limit;
  const res = await API.get('/admin/audit-logs', { params: { limit, offset, page } });
  const data = unwrapData<any>(res);
  const logs = Array.isArray(data) ? data : data?.logs || [];
  const total = res.data?.pagination?.total ?? (Array.isArray(data) ? data.length : data?.total || 0);
  return {
    logs,
    total,
    page: res.data?.pagination?.page ?? data?.page ?? page,
    totalPages: res.data?.pagination?.totalPages ?? data?.totalPages ?? Math.max(1, Math.ceil(total / limit)),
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
    return unwrapData<StoreAddressResponse>(res);
  } catch (err: any) {
    if (err?.response?.status === 404) {
      const legacyRes = await API.get('/admin/store-address');
      const legacy = unwrapData<any>(legacyRes);
      return {
        is_configured: Boolean(legacy?.is_configured),
        address: legacy?.address || null,
        addresses: legacy?.addresses || (legacy?.address ? [legacy.address] : []),
      };
    }
    throw err;
  }
};

export const adminUpdateStoreAddress = async (
  payload: StoreAddressData
): Promise<StoreAddressResponse> => {
  const res = await API.put('/admin/store-address', payload);
  const data = unwrapData<any>(res);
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
  return unwrapData<StoreAddressResponse>(res);
};

export const adminUpdateStoreBranch = async (
  id: number,
  payload: StoreAddressData
): Promise<StoreAddressResponse> => {
  const res = await API.put(`/admin/store-addresses/${id}`, payload);
  return unwrapData<StoreAddressResponse>(res);
};

export const adminSetPrimaryStoreBranch = async (
  id: number
): Promise<StoreAddressResponse> => {
  const res = await API.patch(`/admin/store-addresses/${id}/primary`);
  return unwrapData<StoreAddressResponse>(res);
};

export const adminToggleStoreBranch = async (
  id: number
): Promise<StoreAddressResponse> => {
  const res = await API.patch(`/admin/store-addresses/${id}/toggle`);
  return unwrapData<StoreAddressResponse>(res);
};

export const adminDeleteStoreBranch = async (
  id: number
): Promise<StoreAddressResponse> => {
  const res = await API.delete(`/admin/store-addresses/${id}`);
  return unwrapData<StoreAddressResponse>(res);
};
