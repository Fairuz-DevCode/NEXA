import axios, { InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

let memoryAccessToken: string | null =
  typeof window !== "undefined" ? localStorage.getItem("nexa_access_token") : null;
let isRefreshing = false;
let refreshTimeoutId: ReturnType<typeof setTimeout> | null = null;
let failedQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

/**
 * Ekstraksi masa kedaluwarsa (exp) dari JWT access token (milidetik)
 */
const parseJwtExp = (token: string): number | null => {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const parsed = JSON.parse(jsonPayload);
    return typeof parsed.exp === "number" ? parsed.exp * 1000 : null;
  } catch {
    return null;
  }
};

/**
 * Silent / Proactive Refresh:
 * Menjadwalkan pembaruan access token secara otomatis di latar belakang
 * sekitar 1 menit sebelum masa aktif 15 menit habis (di menit ke-14).
 * Menjamin UX pengguna tidak pernah terganggu atau terkena jeda 401.
 */
const scheduleProactiveRefresh = (token: string) => {
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
    refreshTimeoutId = null;
  }

  const expMs = parseJwtExp(token);
  if (!expMs) return;

  const remainingMs = expMs - Date.now();
  // Jadwalkan 1 menit (60 detik) sebelum kedaluwarsa, minimal 10 detik dari sekarang
  const refreshDelay = Math.max(remainingMs - 60_000, 10_000);

  refreshTimeoutId = setTimeout(async () => {
    try {
      await refreshAccessToken();
    } catch {
      // Jika refresh gagal (misal koneksi putus sesaat),
      // response interceptor tetap siap menangani 401 saat request berikutnya
    }
  }, refreshDelay);
};

export const setAccessToken = (token: string | null) => {
  memoryAccessToken = token;

  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("nexa_access_token", token);
    } else {
      localStorage.removeItem("nexa_access_token");
    }
  }

  if (token) {
    scheduleProactiveRefresh(token);
  } else {
    if (refreshTimeoutId) {
      clearTimeout(refreshTimeoutId);
      refreshTimeoutId = null;
    }
  }
};

if (memoryAccessToken) {
  scheduleProactiveRefresh(memoryAccessToken);
}

export const getAccessToken = () => memoryAccessToken;

/**
 * Fungsi sentral pembaruan access token via refresh token cookie (HTTP-only)
 */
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

    const newAccessToken = response.data?.payload?.accessToken;
    setAccessToken(newAccessToken);
    processQueue(null, newAccessToken);
    return newAccessToken;
  } catch (refreshError) {
    processQueue(refreshError, null);
    setAccessToken(null);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:session-expired"));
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

    // Otomatis sertakan token CSRF jika ada di cookie
    if (typeof document !== "undefined" && config.headers) {
      const csrfCookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith("_csrf_token="));
      if (csrfCookie) {
        config.headers["x-csrf-token"] = decodeURIComponent(csrfCookie.split("=")[1]);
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
      originalRequest?.url?.includes("auth/refresh") ||
      originalRequest?.url?.includes("auth/login") ||
      originalRequest?.url?.includes("auth/register")
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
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

export { API as api };
export default API;
