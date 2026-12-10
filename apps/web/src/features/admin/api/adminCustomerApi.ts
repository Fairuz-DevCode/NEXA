import API from '@/lib/api';
import { CustomerItem, FeedbackItem } from '@/types';
import type { FeedbackQuery, PaginationQuery } from '@shared/contracts/admin.contract';

export const adminGetCustomers = async (
  params?: PaginationQuery
): Promise<{ customers: CustomerItem[]; total: number; page: number; totalPages: number }> => {
  const res = await API.get('/admin/customers', { params });
  const raw = res.data?.data ?? res.data;
  const customers = Array.isArray(raw) ? raw : Array.isArray(raw?.customers) ? raw.customers : [];
  return {
    customers,
    total: res.data?.pagination?.total ?? raw?.total ?? customers.length,
    page: res.data?.pagination?.page ?? raw?.page ?? 1,
    totalPages: res.data?.pagination?.totalPages ?? raw?.totalPages ?? 1,
  };
};

export const adminGetFeedbacks = async (
  params?: FeedbackQuery
): Promise<{
  feedbacks: FeedbackItem[];
  total: number;
  page: number;
  totalPages: number;
  stats?: { totalFeedback: number; averageRating: string };
}> => {
  const res = await API.get('/admin/feedbacks', { params });
  const raw = res.data?.data ?? res.data;
  const feedbacks = Array.isArray(raw) ? raw : Array.isArray(raw?.feedbacks) ? raw.feedbacks : [];
  return {
    feedbacks,
    total: res.data?.pagination?.total ?? raw?.total ?? feedbacks.length,
    page: res.data?.pagination?.page ?? raw?.page ?? 1,
    totalPages: res.data?.pagination?.totalPages ?? raw?.totalPages ?? 1,
    stats: res.data?.stats ?? raw?.stats,
  };
};
