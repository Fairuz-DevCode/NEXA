import API from '@/lib/api';
import { VoucherItem } from '../definitions';
import type { PaginationQuery } from '@shared/contracts/admin.contract';

export const adminGetVouchers = async (
  params?: PaginationQuery
): Promise<{ vouchers: VoucherItem[]; total: number; page: number; totalPages: number }> => {
  const res = await API.get('/admin/vouchers', { params });
  const raw = res.data?.data ?? res.data;
  const vouchers = Array.isArray(raw) ? raw : Array.isArray(raw?.vouchers) ? raw.vouchers : [];
  return {
    vouchers,
    total: res.data?.pagination?.total ?? raw?.total ?? vouchers.length,
    page: res.data?.pagination?.page ?? raw?.page ?? 1,
    totalPages: res.data?.pagination?.totalPages ?? raw?.totalPages ?? 1,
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
  return (res.data?.data ?? res.data) as VoucherItem;
};

export const adminToggleVoucher = async (id: number): Promise<VoucherItem> => {
  const res = await API.patch(`/admin/vouchers/${id}/toggle`);
  return (res.data?.data ?? res.data) as VoucherItem;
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
  return (res.data?.data ?? res.data) as VoucherItem;
};

export const adminDeleteVoucher = async (id: number): Promise<void> => {
  await API.delete(`/admin/vouchers/${id}`);
};
