import API from '@/lib/api';
import type { UserOrderQuery } from '@shared/contracts/order.contract';
import type {
  ChangePasswordRequest,
  DeleteAccountRequest,
  SubmitFeedbackRequest,
  UpdateProfileRequest,
} from '@shared/contracts/user.contract';
import type { ToggleWishlistRequest } from '@shared/contracts/wishlist.contract';
import {
  Address,
  Order,
  User,
  OrderPagination,
  OrderStatusCounts,
  OrderHistoryResult,
  NotificationPreferences,
  WishlistItem,
} from '@/types';

export type { OrderPagination, OrderStatusCounts, OrderHistoryResult, WishlistItem };

// ============================================================================
// 1. USER PAGE (UserPage.tsx)
// ============================================================================

export const getUserProfile = async (): Promise<User> => {
  const res = await API.get('/users/profile');
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const uploadUserAvatar = async (file: File): Promise<User> => {
  const formData = new FormData();
  formData.append('avatar', file);
  const res = await API.patch('/users/avatar', formData);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

// ============================================================================
// 2. PROFILE PAGE (ProfilePage.tsx)
// ============================================================================

export const updateUserProfile = async (
  payload: Omit<UpdateProfileRequest, 'notification_prefs'> & {
    notification_prefs?: NotificationPreferences;
  }
): Promise<User> => {
  const res = await API.patch('/users/profile', payload);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

// ============================================================================
// 3. ADDRESSES PAGE (AddressesPage.tsx)
// ============================================================================

export const getAddresses = async (): Promise<Address[]> => {
  const res = await API.get('/addresses');
  const data = res.data?.payload ?? res.data?.data ?? res.data;
  return Array.isArray(data) ? data : [];
};

export const createAddress = async (payload: Omit<Address, 'id' | 'user_id'>): Promise<Address> => {
  const res = await API.post('/addresses', payload);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const updateAddress = async (
  id: number | string,
  payload: Partial<Omit<Address, 'id' | 'user_id'>>
): Promise<Address> => {
  const res = await API.patch(`/addresses/${id}`, payload);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const setDefaultAddressApi = async (id: number | string): Promise<Address> => {
  const res = await API.patch(`/addresses/${id}/default`);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const deleteAddress = async (id: number | string) => {
  await API.delete(`/addresses/${id}`);
};

// ============================================================================
// 4. ORDERS PAGE (OrdersPage.tsx)
// ============================================================================

export const getOrderHistory = async (params?: UserOrderQuery): Promise<OrderHistoryResult> => {
  const res = await API.get('/orders', { params });
  const body = res.data?.payload ?? res.data;
  const rawOrders = Array.isArray(body?.orders)
    ? body.orders
    : Array.isArray(body?.data)
      ? body.data
      : [];
  const pagination: OrderPagination = body?.pagination || {
    total: rawOrders.length,
    page: params?.page || 1,
    limit: params?.limit || rawOrders.length || 4,
    totalPages: 1,
    hasMore: false,
  };
  const counts: OrderStatusCounts = body?.counts || {
    ALL: rawOrders.length,
    PENDING: 0,
    PROCESSING: 0,
    SHIPPED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };
  return {
    orders: rawOrders,
    pagination,
    counts,
  };
};

export const getOrderDetail = async (orderId: number | string): Promise<Order> => {
  const res = await API.get(`/orders/${orderId}`);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const cancelOrder = async (orderId: number | string) => {
  const res = await API.patch(`/orders/${orderId}/cancel`);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

// ============================================================================
// 5. VOUCHERS PAGE (VouchersPage.tsx)
// ============================================================================

export const getUserVouchersApi = async () => {
  const res = await API.get('/users/vouchers-points');
  return res.data?.payload ?? res.data?.data ?? res.data;
};

// ============================================================================
// 6. SECURITY PAGE (SecurityPage.tsx)
// ============================================================================

export const changePassword = async (
  payload: Partial<ChangePasswordRequest> & { oldPassword?: string }
) => {
  const body: ChangePasswordRequest = {
    currentPassword: payload.currentPassword || payload.oldPassword || '',
    newPassword: payload.newPassword || '',
  };
  const res = await API.patch('/users/password', body);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const getActiveSessions = async () => {
  const res = await API.get('/users/sessions');
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const logoutAllSessionsApi = async () => {
  const res = await API.post('/users/sessions/logout-all');
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const exportUserDataApi = async () => {
  const res = await API.get('/users/export');
  return res.data?.payload ?? res.data?.data ?? res.data;
};

export const deleteUserAccountApi = async (payload: DeleteAccountRequest) => {
  const res = await API.delete('/users/account', { data: payload });
  return res.data?.payload ?? res.data?.data ?? res.data;
};

// ============================================================================
// 7. FEEDBACK PAGE (FeedbackPage.tsx)
// ============================================================================

export const submitFeedback = async (payload: SubmitFeedbackRequest) => {
  const res = await API.post('/users/feedback', payload);
  return res.data?.payload ?? res.data?.data ?? res.data;
};

// ============================================================================
// 8. WISHLIST PAGE (WishlistPage.tsx)
// ============================================================================

export const getWishlistApi = async (): Promise<WishlistItem[]> => {
  const res = await API.get('/wishlist');
  const data = res.data?.payload ?? res.data?.data ?? res.data;
  return Array.isArray(data) ? data : [];
};

export const toggleWishlistApi = async (
  productId: number
): Promise<{ inWishlist: boolean; message: string }> => {
  const payload: ToggleWishlistRequest = { productId };
  const res = await API.post('/wishlist/toggle', payload);
  const body = res.data?.payload ?? res.data?.data ?? res.data;
  const inWishlist = Boolean(body?.inWishlist);
  return {
    inWishlist,
    message:
      res.data?.message ||
      (inWishlist ? 'Ditambahkan ke Wishlist' : 'Dihapus dari Wishlist'),
  };
};
