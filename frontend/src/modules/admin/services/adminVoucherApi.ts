import API from '../../../shared/services/api';
import { VoucherItem } from '../constants';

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
