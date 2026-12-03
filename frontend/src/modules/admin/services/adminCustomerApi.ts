import API from '../../../shared/services/api';
import { CustomerItem, FeedbackItem } from '../../../types';

export const adminGetCustomers = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<{ customers: CustomerItem[]; total: number; page: number; totalPages: number }> => {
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
  feedbacks: FeedbackItem[];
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
