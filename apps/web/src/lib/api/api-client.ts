import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { env } from '../env';

const API_BASE_URL = env.API_BASE_URL;

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

let memoryAccessToken: string | null =
  typeof window !== 'undefined' ? localStorage.getItem('nexa_access_token') : null;
let isRefreshing = false;
let refreshTimeoutId: ReturnType<typeof setTimeout> | null = null;
let failedQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const parseJwtExp = (token: string): number | null => {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(jsonPayload);
    return typeof parsed.exp === 'number' ? parsed.exp * 1000 : null;
  } catch {
    return null;
  }
};

const scheduleProactiveRefresh = (token: string) => {
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
    refreshTimeoutId = null;
  }

  const expMs = parseJwtExp(token);
  if (!expMs) return;

  const remainingMs = expMs - Date.now();
  const refreshDelay = Math.max(remainingMs - 60_000, 10_000);

  refreshTimeoutId = setTimeout(async () => {
    try {
      await refreshAccessToken();
    } catch {
      // Response interceptor tetap siap menangani 401 saat request berikutnya
    }
  }, refreshDelay);
};

export const setAccessToken = (token: string | null) => {
  memoryAccessToken = token;

  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('nexa_access_token', token);
    } else {
      localStorage.removeItem('nexa_access_token');
    }
  }

  if (token) {
    scheduleProactiveRefresh(token);
  } else if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
    refreshTimeoutId = null;
  }
};

if (memoryAccessToken) {
  scheduleProactiveRefresh(memoryAccessToken);
}

export const getAccessToken = () => memoryAccessToken;

export const refreshAccessToken = async (): Promise<string | null> => {
  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  isRefreshing = true;

  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/refresh`,
      {},
      { withCredentials: true }
    );

    const newAccessToken =
      response.data?.payload?.accessToken ?? response.data?.accessToken ?? null;
    setAccessToken(newAccessToken);
    processQueue(null, newAccessToken);
    return newAccessToken;
  } catch (refreshError) {
    processQueue(refreshError, null);
    setAccessToken(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth:session-expired'));
    }
    throw refreshError;
  } finally {
    isRefreshing = false;
  }
};

API.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (memoryAccessToken && config.headers) {
      config.headers.Authorization = `Bearer ${memoryAccessToken}`;
    }

    if (typeof document !== 'undefined' && config.headers) {
      const csrfCookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('_csrf_token='));
      if (csrfCookie) {
        config.headers['x-csrf-token'] = decodeURIComponent(csrfCookie.split('=')[1]);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      originalRequest?.url?.includes('auth/refresh') ||
      originalRequest?.url?.includes('auth/login') ||
      originalRequest?.url?.includes('auth/register')
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshAccessToken();
        if (originalRequest.headers && newAccessToken) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        return API(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function apiCall<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await API.request(config);
  return (response.data?.payload ?? response.data?.data ?? response.data) as T;
}

export async function apiCallPaginated<T>(
  config: AxiosRequestConfig
): Promise<PaginatedResult<T>> {
  const response = await API.request(config);
  const raw = response.data?.payload ?? response.data;
  const items = (raw?.items ?? raw?.data ?? (Array.isArray(raw) ? raw : [])) as T[];
  const pagination = raw?.pagination ?? raw?.meta ?? response.data?.pagination ?? {};

  const total = Number(pagination.total ?? items.length);
  const page = Number(pagination.page ?? 1);
  const limit = Number(pagination.limit ?? (items.length || 10));
  const totalPages = Number(pagination.totalPages ?? Math.max(1, Math.ceil(total / Math.max(limit, 1))));

  return { items, total, page, limit, totalPages };
}

export function extractApiErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[]; error?: string } | undefined;
    if (Array.isArray(data?.message)) {
      return data.message.join(', ');
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (typeof data?.error === 'string' && data.error.trim()) {
      return data.error;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export { API as api, API };
export default API;
