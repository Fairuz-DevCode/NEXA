import { useState, useEffect, useCallback, useRef } from 'react';
import { adminGetDashboardOverview } from '../api/adminApi';
import {
  createDefaultDashboard,
  buildFallbackDashboardFromExistingApis,
} from '../utils/dashboardFallback';
import { useAuditLogs } from './useAuditLogs';
import { useStoreBranches } from './useStoreBranches';
import {
  AdminDashboardPayload,
  CategoryRange,
  SalesRange,
  TopProductsRange,
} from '@/types';

const POLL_INTERVAL_MS = 15_000;

const normalizeDashboardPayload = (
  payload: Partial<AdminDashboardPayload> | null | undefined
): AdminDashboardPayload => {
  const fallback = createDefaultDashboard();
  if (!payload) return fallback;

  return {
    ...fallback,
    ...payload,
    stats: {
      ...fallback.stats,
      ...(payload.stats || {}),
      revenueSparkline: payload.stats?.revenueSparkline ?? fallback.stats.revenueSparkline,
      ordersSparkline: payload.stats?.ordersSparkline ?? fallback.stats.ordersSparkline,
      productsSparkline: payload.stats?.productsSparkline ?? fallback.stats.productsSparkline,
      customersSparkline: payload.stats?.customersSparkline ?? fallback.stats.customersSparkline,
      statusBreakdown: {
        ...fallback.stats.statusBreakdown,
        ...(payload.stats?.statusBreakdown || {}),
      },
    },
    salesChart: {
      ...fallback.salesChart,
      ...(payload.salesChart || {}),
      series: payload.salesChart?.series ?? fallback.salesChart.series,
      peak: payload.salesChart?.peak ?? fallback.salesChart.peak,
    },
    categorySales: {
      ...fallback.categorySales,
      ...(payload.categorySales || {}),
      categories: payload.categorySales?.categories ?? fallback.categorySales.categories,
    },
    topProducts: {
      ...fallback.topProducts,
      ...(payload.topProducts || {}),
      items: payload.topProducts?.items ?? fallback.topProducts.items,
    },
    recentOrders: Array.isArray(payload.recentOrders) ? payload.recentOrders : fallback.recentOrders,
    securitySummary: {
      ...fallback.securitySummary,
      ...(payload.securitySummary || {}),
      admins: payload.securitySummary?.admins ?? fallback.securitySummary.admins,
    },
    auditLogs: Array.isArray(payload.auditLogs) ? payload.auditLogs : fallback.auditLogs,
    notifications: Array.isArray(payload.notifications) ? payload.notifications : fallback.notifications,
    searchResults: payload.searchResults ?? null,
  };
};

export const useAdminDashboard = () => {
  const [dashboard, setDashboard] = useState<AdminDashboardPayload>(() => createDefaultDashboard());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tab & Sub-tab Navigation
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'discounts' | 'customers'>('overview');
  const [ordersSubTab, setOrdersSubTab] = useState<'logistics' | 'finance'>('logistics');
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Filter & Search Ranges
  const [salesRange, setSalesRange] = useState<SalesRange>('weekly');
  const [categoryRange, setCategoryRange] = useState<CategoryRange>('monthly');
  const [topRange, setTopRange] = useState<TopProductsRange>('weekly');
  const [orderStatus, setOrderStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  const { syncAuditLogs, ...auditLogState } = useAuditLogs(5);
  const storeBranchState = useStoreBranches();

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchDashboard = useCallback(
    async (silent = false) => {
      if (!hasLoadedRef.current && !silent) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      try {
        const data = await adminGetDashboardOverview({
          salesRange,
          categoryRange,
          topRange,
          orderStatus,
          search: debouncedSearch || undefined,
        });
        if (!data || !data.stats) {
          const fallbackData = await buildFallbackDashboardFromExistingApis({
            salesRange,
            categoryRange,
            topRange,
            orderStatus,
            search: debouncedSearch,
          });
          setDashboard(normalizeDashboardPayload(fallbackData));
          if (fallbackData.auditLogs) {
            syncAuditLogs(fallbackData.auditLogs);
          }
          setError(null);
          hasLoadedRef.current = true;
          return;
        }
        const normalized = normalizeDashboardPayload(data);
        setDashboard(normalized);
        if (normalized.auditLogs) {
          syncAuditLogs(normalized.auditLogs);
        }
        setError(null);
        hasLoadedRef.current = true;
      } catch (err: any) {
        if (err?.response?.status === 404) {
          try {
            const fallbackData = await buildFallbackDashboardFromExistingApis({
              salesRange,
              categoryRange,
              topRange,
              orderStatus,
              search: debouncedSearch,
            });
            setDashboard(normalizeDashboardPayload(fallbackData));
            if (fallbackData.auditLogs) {
              syncAuditLogs(fallbackData.auditLogs);
            }
            setError(null);
            hasLoadedRef.current = true;
            return;
          } catch {
            // lanjut ke error state ringan tanpa menghilangkan UI
          }
        }
        setError(err?.response?.data?.message || err?.message || 'Gagal menyinkronkan data terbaru');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [salesRange, categoryRange, topRange, orderStatus, debouncedSearch, syncAuditLogs]
  );

  const handleTabChange = (tab: 'overview' | 'products' | 'orders' | 'discounts' | 'customers') => {
    setActiveTab(tab);
    if (tab === 'overview') {
      fetchDashboard(true);
    }
  };

  const handleOpenOrders = (subTab: 'logistics' | 'finance' = 'logistics') => {
    setOrdersSubTab(subTab);
    handleTabChange('orders');
  };

  useEffect(() => {
    fetchDashboard(hasLoadedRef.current);
  }, [fetchDashboard]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchDashboard(true);
      }
    }, POLL_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        fetchDashboard(true);
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [fetchDashboard]);

  const stats = {
    totalProducts: dashboard?.stats?.totalProducts ?? 0,
    totalCategories: dashboard?.stats?.totalCategories ?? 0,
    totalOrders: dashboard?.stats?.totalOrders ?? 0,
    activeCustomers: dashboard?.stats?.activeCustomers ?? 0,
  };

  return {
    dashboard,
    stats,
    loading,
    refreshing,
    error,
    salesRange,
    setSalesRange,
    categoryRange,
    setCategoryRange,
    topRange,
    setTopRange,
    orderStatus,
    setOrderStatus,
    searchQuery,
    setSearchQuery,
    refresh: () => fetchDashboard(true),
    // Tabs & Navigation
    activeTab,
    setActiveTab,
    ordersSubTab,
    setOrdersSubTab,
    handleTabChange,
    handleOpenOrders,
    isNotifOpen,
    setIsNotifOpen,
    // Audit Logs
    ...auditLogState,
    // Store Branches
    ...storeBranchState,
  };
};
