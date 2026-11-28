import { useState, useEffect, useCallback, useRef } from 'react';
import {
  adminGetDashboardOverview,
  adminGetOrders,
} from '../services/adminApi';
import { getProducts } from '../../product/services/productApi';
import API from '../../../shared/services/api';
import {
  AdminDashboardPayload,
  CategoryRange,
  SalesRange,
  TopProductsRange,
} from '../../../types';

const POLL_INTERVAL_MS = 15_000;
const DAY_SHORT_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTH_SHORT_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const CATEGORY_COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#1d4ed8'];
const CONFIRMED_STATUSES = new Set(['paid', 'shipped', 'completed']);

const createDefaultDashboard = (): AdminDashboardPayload => {
  const now = new Date();
  const defaultSeries = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - idx));
    return { label: DAY_SHORT_NAMES[d.getDay()], sales: 0, orders: 0 };
  });

  return {
    generatedAt: now.toISOString(),
    stats: {
      totalRevenue: 0,
      revenueGrowth: 0,
      revenueSparkline: Array.from({ length: 7 }, () => ({ val: 0 })),
      totalOrders: 0,
      ordersGrowth: 0,
      ordersSparkline: Array.from({ length: 7 }, () => ({ val: 0 })),
      totalProducts: 0,
      totalCategories: 0,
      lowStockCount: 0,
      productsGrowth: 0,
      productsSparkline: Array.from({ length: 7 }, () => ({ val: 0 })),
      activeCustomers: 0,
      customersGrowth: 0,
      customersSparkline: Array.from({ length: 7 }, () => ({ val: 0 })),
      statusBreakdown: { pending: 0, paid: 0, shipped: 0, completed: 0, cancel: 0 },
      totalUnitsSold: 0,
      unitsSoldGrowth: 0,
      unitsSoldSparkline: Array.from({ length: 7 }, () => ({ val: 0 })),
    },
    salesChart: {
      range: 'weekly',
      totalSales: 0,
      growthPercent: 0,
      peak: { label: defaultSeries[defaultSeries.length - 1].label, sales: 0, orders: 0 },
      series: defaultSeries,
    },
    categorySales: {
      range: 'monthly',
      totalUnitsSold: 0,
      totalRevenue: 0,
      growthPercent: 0,
      allTimeSalesCount: 0,
      categories: [],
    },
    topProducts: {
      range: 'weekly',
      items: [],
    },
    recentOrders: [],
    securitySummary: {
      verificationRate: 100,
      totalAuditLogs: 0,
      admins: [],
    },
    auditLogs: [],
    notifications: [],
    searchResults: null,
  };
};

const getDayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Fallback agregasi langsung dari endpoint existing (/orders/admin, /products, /categories)
 * apabila backend belum direstart untuk endpoint /api/admin/dashboard.
 */
const buildFallbackDashboardFromExistingApis = async (params: {
  salesRange: SalesRange;
  categoryRange: CategoryRange;
  topRange: TopProductsRange;
  orderStatus: string;
  search: string;
}): Promise<AdminDashboardPayload> => {
  const [ordersRes, productsRes, categoriesRes] = await Promise.all([
    adminGetOrders({ page: 1, limit: 100 }).catch(() => ({ orders: [], total: 0 })),
    getProducts(1, 100).catch(() => ({ products: [], totalItems: 0 })),
    API.get('/categories').then((r) => r.data.payload).catch(() => ({ categories: [] })),
  ]);

  const orders: any[] = ordersRes?.orders || [];
  const products: any[] = productsRes?.products || [];
  const categories: any[] = categoriesRes?.categories || categoriesRes || [];

  const totalProducts = productsRes?.totalItems || products.length || 0;
  const totalOrders = ordersRes?.total || orders.length || 0;

  let totalRevenue = 0;
  const statusBreakdown: Record<string, number> = {
    pending: 0,
    paid: 0,
    shipped: 0,
    completed: 0,
    cancel: 0,
  };
  const customerKeys = new Set<string>();

  const prodById = new Map<number, any>(products.map((p) => [Number(p.id), p]));

  const now = new Date();
  const sevenDaysStart = new Date(now);
  sevenDaysStart.setHours(0, 0, 0, 0);
  sevenDaysStart.setDate(sevenDaysStart.getDate() - 6);

  const dayMap = new Map<string, { label: string; revenue: number; count: number; units: number }>();
  const dayKeys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const k = getDayKey(d);
    dayKeys.push(k);
    dayMap.set(k, { label: DAY_SHORT_NAMES[d.getDay()], revenue: 0, count: 0, units: 0 });
  }

  const topProdAgg = new Map<number, { id: number; name: string; sku: string; price: number; img_url: string; soldCount: number }>();
  const catUnitsAgg = new Map<string, { categoryId: number; category: string; label: string; revenue: number; units: number }>();
  for (const c of categories) {
    catUnitsAgg.set(String(c.id), {
      categoryId: Number(c.id),
      category: c.slug || String(c.name).toLowerCase(),
      label: c.name,
      revenue: 0,
      units: 0,
    });
  }

  let allTimeSalesCount = 0;

  for (const o of orders) {
    const s = String(o.status || 'pending').toLowerCase();
    statusBreakdown[s] = (statusBreakdown[s] || 0) + 1;
    if (o.user_id) customerKeys.add(String(o.user_id));

    const isConfirmed = CONFIRMED_STATUSES.has(s);
    const amt = Number(o.total_amount || 0);
    if (isConfirmed) {
      totalRevenue += amt;
    }

    let orderUnits = 0;
    for (const item of o.items || []) {
      const qty = Number(item.quantity || 0);
      orderUnits += qty;
    }

    if (o.created_at) {
      const k = getDayKey(new Date(o.created_at));
      const b = dayMap.get(k);
      if (b) {
        b.count += 1;
        if (isConfirmed) {
          b.revenue += amt;
          b.units += orderUnits;
        }
      }
    }

    const orderDate = o.created_at ? new Date(o.created_at) : null;
    const isWithinTopRange =
      !orderDate ||
      params.topRange === 'all' ||
      (params.topRange === 'weekly' && orderDate >= sevenDaysStart) ||
      (params.topRange === 'monthly' && orderDate >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)) ||
      (params.topRange === 'quarterly' && orderDate >= new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000));

    for (const item of o.items || []) {
      const qty = Number(item.quantity || 0);
      const itemRev = Number(item.price || 0) * qty;
      if (isConfirmed) {
        allTimeSalesCount += qty;
        const pid = Number(item.product_id);
        const prodMeta = prodById.get(pid);
        if (isWithinTopRange) {
          const existingTop = topProdAgg.get(pid);
          if (existingTop) {
            existingTop.soldCount += qty;
          } else {
            topProdAgg.set(pid, {
              id: pid,
              name: item.product_name || prodMeta?.name || `Produk #${pid}`,
              sku: prodMeta?.sku || `SKU-${pid}`,
              price: Number(item.price || prodMeta?.price || 0),
              img_url: prodMeta?.img_url || prodMeta?.image_url || '',
              soldCount: qty,
            });
          }
        }

        const catId = String(prodMeta?.category_id || prodMeta?.categories?.id || '');
        if (catId && catUnitsAgg.has(catId)) {
          const ce = catUnitsAgg.get(catId)!;
          ce.units += qty;
          ce.revenue += itemRev;
        }
      }
    }
  }

  const series = dayKeys.map((k) => {
    const b = dayMap.get(k)!;
    return { label: b.label, sales: b.revenue, orders: b.count };
  });

  if (params.salesRange === 'yearly') {
    const months = Array.from({ length: 12 }, (_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - idx), 1);
      return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: MONTH_SHORT_NAMES[d.getMonth()], sales: 0, orders: 0 };
    });
    const mMap = new Map(months.map((m) => [m.key, m]));
    for (const o of orders) {
      if (!o.created_at || !CONFIRMED_STATUSES.has(String(o.status || '').toLowerCase())) continue;
      const d = new Date(o.created_at);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = mMap.get(k);
      if (bucket) {
        bucket.sales += Number(o.total_amount || 0);
        bucket.orders += 1;
      }
    }
    series.splice(0, series.length, ...months.map(({ label, sales, orders: ord }) => ({ label, sales, orders: ord })));
  }

  const peak = series.reduce((best, cur) => (cur.sales > best.sales ? cur : best), series[0] || { label: '-', sales: 0, orders: 0 });
  const totalSalesInRange = series.reduce((acc, s) => acc + s.sales, 0);

  const catList = Array.from(catUnitsAgg.values())
    .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
    .slice(0, 6)
    .map((c, idx) => ({
      ...c,
      value: c.units,
      percentage: allTimeSalesCount > 0 ? Math.round((c.units / allTimeSalesCount) * 100) : 0,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }));

  const filteredRecent = orders
    .filter((o) => {
      const matchesStatus =
        !params.orderStatus ||
        params.orderStatus === 'all' ||
        String(o.status || '').toLowerCase() === params.orderStatus.toLowerCase();
      const q = params.search.toLowerCase();
      const matchesSearch =
        !q ||
        String(o.order_number || '').toLowerCase().includes(q) ||
        String(o.customer_name || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .slice(0, 5)
    .map((o) => {
      const firstItem = o.items?.[0];
      const prodMeta = firstItem ? prodById.get(Number(firstItem.product_id)) : null;
      return {
        id: o.id,
        order_number: o.order_number,
        created_at: o.created_at,
        status: o.status || 'pending',
        total_amount: Number(o.total_amount || 0),
        customer_name: o.customer_name || 'Pelanggan',
        customer_email: o.customer_email || '',
        items_count: (o.items || []).reduce((acc: number, it: any) => acc + Number(it.quantity || 0), 0),
        primary_product: firstItem
          ? {
              id: firstItem.product_id,
              name: firstItem.product_name || prodMeta?.name || 'Produk',
              img_url: prodMeta?.img_url || prodMeta?.image_url || '',
            }
          : null,
      };
    });

  let lowStockCount = 0;
  for (const p of products) {
    for (const v of p.variants || p.product_variants || []) {
      if (Number(v.stock || 0) <= 5) lowStockCount += 1;
    }
  }

  return {
    generatedAt: now.toISOString(),
    stats: {
      totalRevenue,
      revenueGrowth: 0,
      revenueSparkline: dayKeys.map((k) => ({ val: dayMap.get(k)?.revenue || 0 })),
      totalOrders,
      ordersGrowth: 0,
      ordersSparkline: dayKeys.map((k) => ({ val: dayMap.get(k)?.count || 0 })),
      totalProducts,
      totalCategories: categories.length,
      lowStockCount,
      productsGrowth: 0,
      productsSparkline: dayKeys.map((k) => ({ val: dayMap.get(k)?.units || 0 })),
      totalUnitsSold: allTimeSalesCount,
      unitsSoldGrowth: 0,
      unitsSoldSparkline: dayKeys.map((k) => ({ val: dayMap.get(k)?.units || 0 })),
      activeCustomers: customerKeys.size,
      customersGrowth: 0,
      customersSparkline: dayKeys.map(() => ({ val: customerKeys.size })),
      statusBreakdown,
    },
    salesChart: {
      range: params.salesRange,
      totalSales: totalSalesInRange,
      growthPercent: 0,
      peak,
      series,
    },
    categorySales: {
      range: params.categoryRange,
      totalUnitsSold: allTimeSalesCount,
      totalRevenue,
      growthPercent: 0,
      allTimeSalesCount,
      categories: catList,
    },
    topProducts: {
      range: params.topRange,
      items: Array.from(topProdAgg.values())
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 5),
    },
    recentOrders: filteredRecent,
    securitySummary: {
      verificationRate: 100,
      totalAuditLogs: 0,
      admins: [],
    },
    auditLogs: [],
    notifications:
      (statusBreakdown.pending || 0) > 0
        ? [
            {
              id: 'fallback-pending',
              type: 'order',
              title: `${statusBreakdown.pending} Pesanan Menunggu Pembayaran`,
              description: 'Pantau status order di Kelola Pesanan.',
              created_at: now.toISOString(),
            },
          ]
        : [],
    searchResults: params.search
      ? {
          query: params.search,
          products: products
            .filter((p) => String(p.name || '').toLowerCase().includes(params.search.toLowerCase()))
            .slice(0, 5)
            .map((p) => ({
              id: p.id,
              name: p.name,
              sku: p.sku || '',
              price: Number(p.price || 0),
              img_url: p.img_url || '',
            })),
          orders: orders
            .filter((o) => String(o.order_number || '').toLowerCase().includes(params.search.toLowerCase()))
            .slice(0, 5)
            .map((o) => ({
              id: o.id,
              order_number: o.order_number,
              status: o.status,
              total_amount: Number(o.total_amount || 0),
              created_at: o.created_at,
            })),
          users: [],
        }
      : null,
  };
};

export const useAdminDashboard = () => {
  const [dashboard, setDashboard] = useState<AdminDashboardPayload>(() => createDefaultDashboard());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [salesRange, setSalesRange] = useState<SalesRange>('weekly');
  const [categoryRange, setCategoryRange] = useState<CategoryRange>('monthly');
  const [topRange, setTopRange] = useState<TopProductsRange>('weekly');
  const [orderStatus, setOrderStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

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
        setError(null);
        hasLoadedRef.current = true;
      } catch (err: any) {
        // Jika endpoint /api/admin/dashboard belum aktif (404 / server belum direstart),
        // fallback otomatis ke agregasi real dari /orders/admin, /products, dan /categories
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
    [salesRange, categoryRange, topRange, orderStatus, debouncedSearch]
  );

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
  };
};
