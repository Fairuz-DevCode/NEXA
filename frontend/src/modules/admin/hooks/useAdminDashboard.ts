import { useState, useEffect, useCallback, useRef } from 'react';
import { adminGetDashboardOverview } from '../services/adminApi';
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
} from '../../../types';

const POLL_INTERVAL_MS = 15_000;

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
        setDashboard(data);
        if (data.auditLogs) {
          syncAuditLogs(data.auditLogs);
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
            setDashboard(fallbackData);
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
    totalProducts: dashboard.stats.totalProducts ?? 0,
    totalCategories: dashboard.stats.totalCategories ?? 0,
    totalOrders: dashboard.stats.totalOrders ?? 0,
    activeCustomers: dashboard.stats.activeCustomers ?? 0,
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
