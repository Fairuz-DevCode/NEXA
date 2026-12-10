import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  status as PrismaOrderStatus,
  store_settings,
} from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateVoucherDto } from './dto/create-voucher.dto';
import {
  CategoryRange,
  DashboardQueryDto,
  SalesRange,
  TopProductsRange,
} from './dto/dashboard-query.dto';
import { FeedbackQueryDto, PaginationQueryDto } from './dto/pagination-query.dto';
import { UpdateVoucherDto } from './dto/update-voucher.dto';
import { UpsertStoreAddressDto } from './dto/upsert-store-address.dto';
import { VoucherResponseDto } from './dto/voucher-response.dto';

const CONFIRMED_ORDER_STATUSES: PrismaOrderStatus[] = [
  'paid',
  'packing',
  'shipped',
  'completed',
];
const CATEGORY_COLORS = [
  '#2563eb',
  '#3b82f6',
  '#60a5fa',
  '#93c5fd',
  '#bfdbfe',
  '#1d4ed8',
];
const DAY_SHORT_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTH_SHORT_NAMES = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

const getDayKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getMonthKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

const calcGrowthPercent = (current: number, previous: number): number => {
  if (previous <= 0) {
    return current > 0 ? 100 : 0;
  }
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

const getRangeStartDate = (
  range: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'all',
): Date | null => {
  const now = new Date();
  if (range === 'weekly') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    return start;
  }
  if (range === 'monthly') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 29);
    return start;
  }
  if (range === 'quarterly') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 89);
    return start;
  }
  if (range === 'yearly') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - 11, 1);
    return start;
  }
  return null;
};

const getPreviousRangeBounds = (
  range: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'all',
): { start: Date; end: Date } | null => {
  const currentStart = getRangeStartDate(range);
  if (!currentStart) return null;

  const end = new Date(currentStart);
  end.setMilliseconds(-1);

  const start = new Date(currentStart);
  if (range === 'weekly') {
    start.setDate(start.getDate() - 7);
  } else if (range === 'monthly') {
    start.setDate(start.getDate() - 30);
  } else if (range === 'quarterly') {
    start.setDate(start.getDate() - 90);
  } else if (range === 'yearly') {
    start.setFullYear(start.getFullYear() - 1);
  }
  return { start, end };
};

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== DASHBOARD ====================

  async getDashboardOverview(query: DashboardQueryDto) {
    const salesRange: SalesRange = query.salesRange ?? 'weekly';
    const categoryRange: CategoryRange = query.categoryRange ?? 'monthly';
    const topRange: TopProductsRange = query.topRange ?? 'weekly';
    const orderStatus = query.orderStatus ?? 'all';
    const search = query.search?.trim() ?? '';

    const now = new Date();
    const sevenDaysStart = new Date(now);
    sevenDaysStart.setHours(0, 0, 0, 0);
    sevenDaysStart.setDate(sevenDaysStart.getDate() - 6);

    const fourteenDaysStart = new Date(sevenDaysStart);
    fourteenDaysStart.setDate(fourteenDaysStart.getDate() - 7);

    const salesStart = getRangeStartDate(salesRange) || new Date(0);
    const prevSalesBounds = getPreviousRangeBounds(salesRange);
    const earliestSalesFetch =
      prevSalesBounds && prevSalesBounds.start < fourteenDaysStart
        ? prevSalesBounds.start
        : fourteenDaysStart < salesStart
          ? fourteenDaysStart
          : salesStart;

    const categoryStart = getRangeStartDate(categoryRange);
    const prevCategoryBounds = getPreviousRangeBounds(categoryRange);
    const topStart = getRangeStartDate(topRange);

    const recentOrderWhere: Prisma.ordersWhereInput = {};
    if (
      orderStatus &&
      orderStatus.toLowerCase() !== 'all' &&
      orderStatus.toLowerCase() !== 'semua'
    ) {
      recentOrderWhere.status =
        orderStatus.toLowerCase() as PrismaOrderStatus;
    }
    if (search) {
      recentOrderWhere.OR = [
        { order_number: { contains: search, mode: 'insensitive' } },
        {
          shipping_recipient_name: { contains: search, mode: 'insensitive' },
        },
        {
          order_items: {
            some: { product_name: { contains: search, mode: 'insensitive' } },
          },
        },
      ];
    }

    const [
      orderStatusGroups,
      recentTimelineOrders,
      totalProducts,
      totalCategories,
      lowStockVariants,
      recentProducts,
      activeCustomers,
      recentCustomers,
      allCategories,
      categoryOrderItems,
      prevCategoryOrderItems,
      allTimeSalesItemsAgg,
      topOrderItems,
      recentOrdersRaw,
      adminUsers,
      searchResults,
      allFinanceOrders,
    ] = await Promise.all([
      this.prisma.orders.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { total_amount: true },
      }),
      this.prisma.orders.findMany({
        where: { created_at: { gte: earliestSalesFetch } },
        select: {
          id: true,
          total_amount: true,
          status: true,
          created_at: true,
          order_items: { select: { quantity: true } },
        },
      }),
      this.prisma.products.count({ where: { deleted_at: null } }),
      this.prisma.categories.count({ where: { deleted_at: null } }),
      this.prisma.product_variants.findMany({
        where: { deleted_at: null, stock: { lte: 5 } },
        take: 6,
        orderBy: { stock: 'asc' },
        include: {
          products: {
            select: { id: true, name: true, sku: true, deleted_at: true },
          },
        },
      }),
      this.prisma.products.findMany({
        where: { deleted_at: null, created_at: { gte: fourteenDaysStart } },
        select: { id: true, created_at: true },
      }),
      this.prisma.users.count({ where: { deleted_at: null, role: 'user' } }),
      this.prisma.users.findMany({
        where: {
          deleted_at: null,
          role: 'user',
          created_at: { gte: fourteenDaysStart },
        },
        select: { id: true, created_at: true },
      }),
      this.prisma.categories.findMany({
        where: { deleted_at: null },
        select: { id: true, name: true, slug: true },
        orderBy: { id: 'asc' },
      }),
      this.prisma.order_items.findMany({
        where: {
          orders: {
            status: { in: CONFIRMED_ORDER_STATUSES },
            ...(categoryStart ? { created_at: { gte: categoryStart } } : {}),
          },
        },
        select: {
          price: true,
          quantity: true,
          products: {
            select: {
              category_id: true,
              categories: { select: { id: true, name: true } },
            },
          },
        },
      }),
      prevCategoryBounds
        ? this.prisma.order_items.aggregate({
            where: {
              orders: {
                status: { in: CONFIRMED_ORDER_STATUSES },
                created_at: {
                  gte: prevCategoryBounds.start,
                  lte: prevCategoryBounds.end,
                },
              },
            },
            _sum: { quantity: true },
          })
        : Promise.resolve({ _sum: { quantity: 0 } }),
      this.prisma.order_items.aggregate({
        where: {
          orders: { status: { in: CONFIRMED_ORDER_STATUSES } },
        },
        _sum: { quantity: true },
      }),
      this.prisma.order_items.groupBy({
        by: ['product_id'],
        where: {
          orders: {
            status: { in: CONFIRMED_ORDER_STATUSES },
            ...(topStart ? { created_at: { gte: topStart } } : {}),
          },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
      this.prisma.orders.findMany({
        where: recentOrderWhere,
        take: 5,
        orderBy: { created_at: 'desc' },
        include: {
          order_items: {
            orderBy: { id: 'asc' },
            include: {
              products: { select: { id: true, name: true, img_url: true } },
            },
          },
        },
      }),
      this.prisma.users.findMany({
        where: { role: 'admin', deleted_at: null },
        select: {
          id: true,
          name: true,
          email: true,
          avatar_url: true,
          is_two_factor_enabled: true,
          created_at: true,
        },
        orderBy: { id: 'asc' },
      }),
      (search
        ? Promise.all([
            this.prisma.products.findMany({
              where: {
                deleted_at: null,
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { sku: { contains: search, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: {
                id: true,
                name: true,
                sku: true,
                price: true,
                img_url: true,
              },
            }),
            this.prisma.orders.findMany({
              where: {
                OR: [
                  { order_number: { contains: search, mode: 'insensitive' } },
                  {
                    shipping_recipient_name: {
                      contains: search,
                      mode: 'insensitive',
                    },
                  },
                ],
              },
              take: 5,
              orderBy: { created_at: 'desc' },
              select: {
                id: true,
                order_number: true,
                status: true,
                total_amount: true,
                created_at: true,
              },
            }),
            this.prisma.users.findMany({
              where: {
                deleted_at: null,
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { email: { contains: search, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: { id: true, name: true, email: true, role: true },
            }),
          ])
        : Promise.resolve([[], [], []])) as Promise<[any[], any[], any[]]>,
      this.prisma.orders.findMany({
        where: { status: { in: CONFIRMED_ORDER_STATUSES } },
        select: {
          id: true,
          total_amount: true,
          shipping_cost: true,
          discount_amount: true,
          points_discount: true,
          shipping_voucher_code: true,
          status: true,
          created_at: true,
          order_items: {
            select: { price: true, quantity: true },
          },
        },
      }),
    ]);

    // 1. Order Status Breakdown & Totals
    let totalOrders = 0;
    const statusBreakdown: Record<string, number> = {
      pending: 0,
      paid: 0,
      packing: 0,
      shipped: 0,
      completed: 0,
      cancel: 0,
    };

    for (const grp of orderStatusGroups) {
      const s = String(grp.status || 'pending').toLowerCase();
      const cnt = grp._count.id;
      totalOrders += cnt;
      statusBreakdown[s] = (statusBreakdown[s] || 0) + cnt;
    }

    // 2. Last 7 Days & Previous 7 Days Metrics (KPI Growth + Sparklines)
    const last7DaysKeys: string[] = [];
    const revenueByDayMap = new Map<string, number>();
    const ordersByDayMap = new Map<string, number>();
    const unitsByDayMap = new Map<string, number>();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = getDayKey(d);
      last7DaysKeys.push(key);
      revenueByDayMap.set(key, 0);
      ordersByDayMap.set(key, 0);
      unitsByDayMap.set(key, 0);
    }

    let ordersLast7 = 0;
    let ordersPrev7 = 0;
    let unitsLast7 = 0;
    let unitsPrev7 = 0;

    for (const o of recentTimelineOrders) {
      if (!o.created_at) continue;
      const created = new Date(o.created_at);
      const isConfirmed = CONFIRMED_ORDER_STATUSES.includes(
        o.status as PrismaOrderStatus,
      );
      const amt = Number(o.total_amount || 0);
      const orderUnits = (o.order_items || []).reduce(
        (sum, it) => sum + Number(it.quantity || 0),
        0,
      );

      if (created >= sevenDaysStart) {
        ordersLast7 += 1;
        if (isConfirmed) {
          unitsLast7 += orderUnits;
        }
        const key = getDayKey(created);
        if (ordersByDayMap.has(key)) {
          ordersByDayMap.set(key, (ordersByDayMap.get(key) || 0) + 1);
        }
        if (isConfirmed && revenueByDayMap.has(key)) {
          revenueByDayMap.set(key, (revenueByDayMap.get(key) || 0) + amt);
        }
        if (isConfirmed && unitsByDayMap.has(key)) {
          unitsByDayMap.set(key, (unitsByDayMap.get(key) || 0) + orderUnits);
        }
      } else if (created >= fourteenDaysStart && created < sevenDaysStart) {
        ordersPrev7 += 1;
        if (isConfirmed) {
          unitsPrev7 += orderUnits;
        }
      }
    }

    const productsLast7 = recentProducts.filter(
      (p) => p.created_at && new Date(p.created_at) >= sevenDaysStart,
    ).length;
    const productsPrev7 = recentProducts.filter(
      (p) =>
        p.created_at &&
        new Date(p.created_at) >= fourteenDaysStart &&
        new Date(p.created_at) < sevenDaysStart,
    ).length;

    const customersLast7 = recentCustomers.filter(
      (u) => u.created_at && new Date(u.created_at) >= sevenDaysStart,
    ).length;
    const customersPrev7 = recentCustomers.filter(
      (u) =>
        u.created_at &&
        new Date(u.created_at) >= fourteenDaysStart &&
        new Date(u.created_at) < sevenDaysStart,
    ).length;

    const customersAddedByDay = new Map<string, number>();
    for (const key of last7DaysKeys) {
      customersAddedByDay.set(key, 0);
    }
    for (const u of recentCustomers) {
      if (u.created_at) {
        const k = getDayKey(new Date(u.created_at));
        if (customersAddedByDay.has(k)) {
          customersAddedByDay.set(k, (customersAddedByDay.get(k) || 0) + 1);
        }
      }
    }

    let runningCustomers = Math.max(0, activeCustomers - customersLast7);
    const customersSparkline = last7DaysKeys.map((k) => {
      runningCustomers += customersAddedByDay.get(k) || 0;
      return { val: runningCustomers };
    });

    const ordersSparkline = last7DaysKeys.map((k) => ({
      val: ordersByDayMap.get(k) || 0,
    }));
    const unitsSoldSparkline = last7DaysKeys.map((k) => ({
      val: unitsByDayMap.get(k) || 0,
    }));

    // 2b. Detailed Financial Breakdown
    let totalGrossSales = 0;
    let totalPromoExpense = 0;
    let totalCourierObligation = 0;
    let totalNetStoreRevenue = 0;
    let totalBuyerCashInflow = 0;

    const netRevByDayMap = new Map<string, number>();
    const grossByDayMap = new Map<string, number>();
    const promoByDayMap = new Map<string, number>();
    const courierByDayMap = new Map<string, number>();

    for (const key of last7DaysKeys) {
      netRevByDayMap.set(key, 0);
      grossByDayMap.set(key, 0);
      promoByDayMap.set(key, 0);
      courierByDayMap.set(key, 0);
    }

    let netRevLast7 = 0;
    let netRevPrev7 = 0;
    let grossLast7 = 0;
    let grossPrev7 = 0;
    let promoLast7 = 0;
    let promoPrev7 = 0;
    let courierLast7 = 0;
    let courierPrev7 = 0;

    for (const o of allFinanceOrders) {
      const itemsList = Array.isArray(o.order_items) ? o.order_items : [];
      const itemsSubtotal = itemsList.reduce(
        (sum, it) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
        0,
      );
      const shippingCost = Number(o.shipping_cost || 0);
      const grossAmount = itemsSubtotal + shippingCost;
      const netPaid = Number(o.total_amount || 0);
      const discountVal = Number(o.discount_amount || 0);
      const pointsVal = Number(o.points_discount || 0);
      const promoExpense =
        discountVal + pointsVal > 0
          ? discountVal + pointsVal
          : Math.max(0, grossAmount - netPaid);
      const courierObligation = shippingCost;
      const storeNet = Math.max(0, netPaid - courierObligation);

      totalGrossSales += grossAmount;
      totalPromoExpense += promoExpense;
      totalCourierObligation += courierObligation;
      totalNetStoreRevenue += storeNet;
      totalBuyerCashInflow += netPaid;

      if (o.created_at) {
        const created = new Date(o.created_at);
        if (created >= sevenDaysStart) {
          netRevLast7 += storeNet;
          grossLast7 += grossAmount;
          promoLast7 += promoExpense;
          courierLast7 += courierObligation;

          const key = getDayKey(created);
          if (netRevByDayMap.has(key)) {
            netRevByDayMap.set(key, (netRevByDayMap.get(key) || 0) + storeNet);
          }
          if (grossByDayMap.has(key)) {
            grossByDayMap.set(
              key,
              (grossByDayMap.get(key) || 0) + grossAmount,
            );
          }
          if (promoByDayMap.has(key)) {
            promoByDayMap.set(
              key,
              (promoByDayMap.get(key) || 0) + promoExpense,
            );
          }
          if (courierByDayMap.has(key)) {
            courierByDayMap.set(
              key,
              (courierByDayMap.get(key) || 0) + courierObligation,
            );
          }
        } else if (created >= fourteenDaysStart && created < sevenDaysStart) {
          netRevPrev7 += storeNet;
          grossPrev7 += grossAmount;
          promoPrev7 += promoExpense;
          courierPrev7 += courierObligation;
        }
      }
    }

    const netRevenueSparkline = last7DaysKeys.map((k) => ({
      val: netRevByDayMap.get(k) || 0,
    }));
    const grossSalesSparkline = last7DaysKeys.map((k) => ({
      val: grossByDayMap.get(k) || 0,
    }));
    const promoExpenseSparkline = last7DaysKeys.map((k) => ({
      val: promoByDayMap.get(k) || 0,
    }));
    const courierSparkline = last7DaysKeys.map((k) => ({
      val: courierByDayMap.get(k) || 0,
    }));

    // 3. Sales Area Chart Series
    const salesBuckets = new Map<
      string,
      { label: string; sales: number; orders: number }
    >();

    if (salesRange === 'weekly') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const key = getDayKey(d);
        salesBuckets.set(key, {
          label: DAY_SHORT_NAMES[d.getDay()],
          sales: 0,
          orders: 0,
        });
      }
    } else if (salesRange === 'monthly') {
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const key = getDayKey(d);
        const label = `${d.getDate()} ${MONTH_SHORT_NAMES[d.getMonth()]}`;
        salesBuckets.set(key, { label, sales: 0, orders: 0 });
      }
    } else {
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = getMonthKey(d);
        salesBuckets.set(key, {
          label: MONTH_SHORT_NAMES[d.getMonth()],
          sales: 0,
          orders: 0,
        });
      }
    }

    let currentRangeTotalSales = 0;
    let prevRangeTotalSales = 0;

    for (const o of recentTimelineOrders) {
      if (!o.created_at) continue;
      if (!CONFIRMED_ORDER_STATUSES.includes(o.status as PrismaOrderStatus)) {
        continue;
      }
      const created = new Date(o.created_at);
      const amt = Number(o.total_amount || 0);

      if (created >= salesStart) {
        currentRangeTotalSales += amt;
        const key =
          salesRange === 'yearly' ? getMonthKey(created) : getDayKey(created);
        const bucket = salesBuckets.get(key);
        if (bucket) {
          bucket.sales += amt;
          bucket.orders += 1;
        }
      } else if (
        prevSalesBounds &&
        created >= prevSalesBounds.start &&
        created <= prevSalesBounds.end
      ) {
        prevRangeTotalSales += amt;
      }
    }

    const salesSeries = Array.from(salesBuckets.values());
    const peakPoint = salesSeries.reduce(
      (best, item) => (item.sales > best.sales ? item : best),
      salesSeries[0] || { label: '-', sales: 0, orders: 0 },
    );

    // 4. Category Sales (Donut Chart)
    const catMap = new Map<
      number,
      {
        categoryId: number;
        category: string;
        label: string;
        revenue: number;
        units: number;
      }
    >();
    for (const c of allCategories) {
      catMap.set(c.id, {
        categoryId: c.id,
        category: c.slug,
        label: c.name,
        revenue: 0,
        units: 0,
      });
    }

    let rangeCategoryUnits = 0;
    let rangeCategoryRevenue = 0;

    for (const item of categoryOrderItems) {
      const catId = item.products?.category_id;
      const catName = item.products?.categories?.name || 'Lainnya';
      const units = Number(item.quantity || 0);
      const rev = Number(item.price || 0) * units;
      rangeCategoryUnits += units;
      rangeCategoryRevenue += rev;

      if (catId !== undefined && catMap.has(catId)) {
        const entry = catMap.get(catId)!;
        entry.units += units;
        entry.revenue += rev;
      } else if (catId !== undefined) {
        catMap.set(catId, {
          categoryId: catId,
          category: catName.toLowerCase(),
          label: catName,
          revenue: rev,
          units,
        });
      }
    }

    const sortedCategories = Array.from(catMap.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 6)
      .map((cat, idx) => ({
        ...cat,
        value: cat.units,
        percentage:
          rangeCategoryUnits > 0
            ? Math.round((cat.units / rangeCategoryUnits) * 100)
            : 0,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }));

    const prevCatUnits = Number(prevCategoryOrderItems._sum.quantity || 0);
    const categoryGrowth =
      categoryRange === 'all'
        ? 0
        : calcGrowthPercent(rangeCategoryUnits, prevCatUnits);

    // 5. Top Products
    const topProdIds = topOrderItems.map((t) => t.product_id);
    const topProductsMeta =
      topProdIds.length > 0
        ? await this.prisma.products.findMany({
            where: { id: { in: topProdIds } },
            select: {
              id: true,
              name: true,
              sku: true,
              price: true,
              img_url: true,
            },
          })
        : [];
    const topProdMap = new Map(topProductsMeta.map((p) => [p.id, p]));

    const topProducts = topOrderItems
      .map((item) => {
        const prod = topProdMap.get(item.product_id);
        if (!prod) return null;
        const soldCount = Number(item._sum.quantity || 0);
        return {
          id: prod.id,
          name: prod.name,
          sku: prod.sku,
          price: Number(prod.price),
          img_url: prod.img_url,
          soldCount,
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null && p.soldCount > 0)
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 5);

    // 6. Recent Orders + Batch Customer Lookup
    const recentUserIds = Array.from(
      new Set(recentOrdersRaw.map((o) => o.user_id)),
    );
    const recentUsers =
      recentUserIds.length > 0
        ? await this.prisma.users.findMany({
            where: { id: { in: recentUserIds } },
            select: { id: true, name: true, email: true },
          })
        : [];
    const recentUserMap = new Map(recentUsers.map((u) => [u.id, u]));

    const recentOrders = recentOrdersRaw.map((o) => {
      const user = recentUserMap.get(o.user_id);
      const firstItem = o.order_items[0];
      return {
        id: o.id,
        order_number: o.order_number,
        created_at: o.created_at,
        status: o.status || 'pending',
        total_amount: Number(o.total_amount),
        customer_name: o.shipping_recipient_name || user?.name || 'Pelanggan',
        customer_email: user?.email || '',
        items_count: o.order_items.reduce(
          (sum, it) => sum + Number(it.quantity || 0),
          0,
        ),
        primary_product: firstItem
          ? {
              id: firstItem.product_id,
              name:
                firstItem.product_name || firstItem.products?.name || 'Produk',
              img_url: firstItem.products?.img_url || '',
            }
          : null,
      };
    });

    // 7. Notifications
    const notifications: {
      id: string;
      type: 'order' | 'stock' | 'security';
      title: string;
      description: string;
      created_at: string;
    }[] = [];

    if ((statusBreakdown.pending || 0) > 0) {
      notifications.push({
        id: 'notif-pending-orders',
        type: 'order',
        title: `${statusBreakdown.pending} Pesanan Menunggu Pembayaran`,
        description: 'Pantau konfirmasi pembayaran di Kelola Pesanan.',
        created_at: now.toISOString(),
      });
    }
    if ((statusBreakdown.paid || 0) > 0) {
      notifications.push({
        id: 'notif-paid-orders',
        type: 'order',
        title: `${statusBreakdown.paid} Pesanan Siap Dikirim`,
        description:
          'Segera input nomor resi pengiriman untuk pesanan berstatus Paid.',
        created_at: now.toISOString(),
      });
    }
    for (const v of lowStockVariants) {
      if (!v.products || v.products.deleted_at) continue;
      notifications.push({
        id: `notif-stock-${v.id}`,
        type: 'stock',
        title: `Stok Menipis: ${v.products.name} (Size ${v.size})`,
        description: `Sisa ${v.stock} unit (${v.products.sku})`,
        created_at: now.toISOString(),
      });
    }

    const [matchedProducts, matchedOrders, matchedUsers] = searchResults;

    return {
      generatedAt: now.toISOString(),
      stats: {
        totalRevenue: totalNetStoreRevenue,
        revenueGrowth: calcGrowthPercent(netRevLast7, netRevPrev7),
        revenueSparkline: netRevenueSparkline,
        totalNetStoreRevenue,
        netRevenueGrowth: calcGrowthPercent(netRevLast7, netRevPrev7),
        netRevenueSparkline,
        totalGrossSales,
        grossSalesGrowth: calcGrowthPercent(grossLast7, grossPrev7),
        grossSalesSparkline,
        totalPromoExpense,
        promoExpense: totalPromoExpense,
        promoExpenseGrowth: calcGrowthPercent(promoLast7, promoPrev7),
        promoExpenseSparkline,
        totalCourierObligation,
        courierGrowth: calcGrowthPercent(courierLast7, courierPrev7),
        courierSparkline,
        totalBuyerCashInflow,
        totalOrders,
        ordersGrowth: calcGrowthPercent(ordersLast7, ordersPrev7),
        ordersSparkline,
        totalProducts,
        totalCategories,
        lowStockCount: lowStockVariants.filter(
          (v) => v.products && !v.products.deleted_at,
        ).length,
        productsGrowth: calcGrowthPercent(productsLast7, productsPrev7),
        productsSparkline: unitsSoldSparkline,
        totalUnitsSold: Number(allTimeSalesItemsAgg._sum.quantity || 0),
        unitsSoldGrowth: calcGrowthPercent(unitsLast7, unitsPrev7),
        unitsSoldSparkline,
        activeCustomers,
        customersGrowth: calcGrowthPercent(customersLast7, customersPrev7),
        customersSparkline,
        statusBreakdown,
      },
      salesChart: {
        range: salesRange,
        totalSales: currentRangeTotalSales,
        growthPercent: calcGrowthPercent(
          currentRangeTotalSales,
          prevRangeTotalSales,
        ),
        peak: peakPoint,
        series: salesSeries,
      },
      categorySales: {
        range: categoryRange,
        totalUnitsSold: rangeCategoryUnits,
        totalRevenue: rangeCategoryRevenue,
        growthPercent: categoryGrowth,
        allTimeSalesCount: Number(allTimeSalesItemsAgg._sum.quantity || 0),
        categories: sortedCategories,
      },
      topProducts: {
        range: topRange,
        items: topProducts,
      },
      recentOrders,
      securitySummary: {
        verificationRate: 100,
        totalAuditLogs: 0,
        admins: adminUsers,
      },
      auditLogs: [],
      notifications,
      searchResults: search
        ? {
            query: search,
            products: matchedProducts,
            orders: matchedOrders.map((o: any) => ({
              ...o,
              total_amount: Number(o.total_amount),
            })),
            users: matchedUsers,
          }
        : null,
    };
  }

  // ==================== VOUCHERS ====================

  async getVouchers(query?: PaginationQueryDto) {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.vouchersWhereInput = query?.search
      ? {
          OR: [
            { code: { contains: query.search, mode: 'insensitive' } },
            { description: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [rows, total] = await Promise.all([
      this.prisma.vouchers.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          _count: {
            select: { user_vouchers: { where: { is_used: true } } },
          },
        },
      }),
      this.prisma.vouchers.count({ where }),
    ]);

    const mapped = rows.map(({ _count, ...v }) => ({
      ...v,
      used_count: _count.user_vouchers,
    }));

    return {
      vouchers: plainToInstance(VoucherResponseDto, mapped, {
        excludeExtraneousValues: true,
      }),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createVoucher(dto: CreateVoucherDto) {
    try {
      const created = await this.prisma.vouchers.create({
        data: this.buildVoucherCreateInput(dto),
      });

      return plainToInstance(
        VoucherResponseDto,
        { ...created, used_count: 0 },
        { excludeExtraneousValues: true },
      );
    } catch (err: any) {
      this.handleDuplicateVoucherError(err, dto.code);
    }
  }

  async updateVoucher(voucherId: number, dto: UpdateVoucherDto) {
    try {
      const updated = await this.prisma.vouchers.update({
        where: { id: voucherId },
        data: this.buildVoucherUpdateInput(dto),
        include: {
          _count: {
            select: { user_vouchers: { where: { is_used: true } } },
          },
        },
      });

      const { _count, ...voucherData } = updated;
      return plainToInstance(
        VoucherResponseDto,
        { ...voucherData, used_count: _count.user_vouchers },
        { excludeExtraneousValues: true },
      );
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Voucher tidak ditemukan');
      }
      this.handleDuplicateVoucherError(err, dto.code);
    }
  }

  async toggleVoucherStatus(voucherId: number) {
    const existing = await this.prisma.vouchers.findUnique({
      where: { id: voucherId },
    });
    if (!existing) throw new NotFoundException('Voucher tidak ditemukan');

    const updated = await this.prisma.vouchers.update({
      where: { id: voucherId },
      data: { is_active: !existing.is_active },
      include: {
        _count: {
          select: { user_vouchers: { where: { is_used: true } } },
        },
      },
    });

    const { _count, ...voucherData } = updated;
    return plainToInstance(
      VoucherResponseDto,
      { ...voucherData, used_count: _count.user_vouchers },
      { excludeExtraneousValues: true },
    );
  }

  async deleteVoucher(voucherId: number): Promise<boolean> {
    try {
      await this.prisma.vouchers.delete({ where: { id: voucherId } });
      return true;
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Voucher tidak ditemukan');
      }
      throw err;
    }
  }

  // ==================== CUSTOMERS & FEEDBACKS ====================

  async getCustomers(query?: PaginationQueryDto) {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.usersWhereInput = {
      role: 'user',
      deleted_at: null,
      ...(query?.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { email: { contains: query.search, mode: 'insensitive' } },
          { phone: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      this.prisma.users.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar_url: true,
          loyalty_points: true,
          created_at: true,
        },
      }),
      this.prisma.users.count({ where }),
    ]);

    const userIds = users.map((u) => u.id);
    const [addresses, orders] = await Promise.all([
      userIds.length > 0
        ? this.prisma.addresses.findMany({
            where: { user_id: { in: userIds }, deleted_at: null },
            orderBy: [{ is_default: 'desc' }, { id: 'desc' }],
          })
        : [],
      userIds.length > 0
        ? this.prisma.orders.findMany({
            where: { user_id: { in: userIds } },
            select: {
              id: true,
              user_id: true,
              total_amount: true,
              status: true,
              created_at: true,
            },
            orderBy: { created_at: 'desc' },
          })
        : [],
    ]);

    const addressMap = new Map<number, (typeof addresses)[number]>();
    for (const addr of addresses) {
      if (!addressMap.has(addr.user_id)) {
        addressMap.set(addr.user_id, addr);
      }
    }

    const ordersByUserMap = new Map<number, Array<(typeof orders)[number]>>();
    for (const ord of orders) {
      if (!ordersByUserMap.has(ord.user_id)) {
        ordersByUserMap.set(ord.user_id, []);
      }
      ordersByUserMap.get(ord.user_id)!.push(ord);
    }

    const customers = users.map((u) => {
      const primaryAddress = addressMap.get(u.id);
      const userOrders = ordersByUserMap.get(u.id) || [];
      const validOrders = userOrders.filter((o) => o.status !== 'cancel');
      const totalSpent = validOrders.reduce(
        (sum, o) => sum + Number(o.total_amount || 0),
        0,
      );

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || primaryAddress?.phone || '-',
        avatar_url: u.avatar_url || null,
        loyalty_points: u.loyalty_points,
        city: primaryAddress?.city || primaryAddress?.district || '-',
        street_address: primaryAddress?.street_address || '-',
        province: primaryAddress?.province || '-',
        postal_code: primaryAddress?.postal_code || '-',
        total_orders: userOrders.length,
        total_spent: totalSpent,
        last_order_at: userOrders[0]?.created_at || null,
        created_at: u.created_at,
      };
    });

    return {
      customers,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getFeedbacks(query?: FeedbackQueryDto) {
    const page = query?.page ?? 1;
    const limit = query?.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.feedbacksWhereInput = {
      ...(query?.category &&
        query.category !== 'all' &&
        query.category !== 'Semua' && { category: query.category }),
      ...(query?.search && {
        message: { contains: query.search, mode: 'insensitive' },
      }),
    };

    const [rows, total, allForStats] = await Promise.all([
      this.prisma.feedbacks.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          users: {
            select: { id: true, name: true, email: true, avatar_url: true },
          },
        },
      }),
      this.prisma.feedbacks.count({ where }),
      this.prisma.feedbacks.findMany({
        select: { rating: true },
      }),
    ]);

    const feedbacks = rows.map((f) => ({
      id: f.id,
      user_id: f.user_id,
      user_name: f.users?.name || 'Pelanggan Anonim',
      user_email: f.users?.email || '-',
      user_avatar: f.users?.avatar_url || null,
      rating: f.rating,
      category: f.category,
      message: f.message,
      created_at: f.created_at,
    }));

    const totalRatings = allForStats.reduce(
      (sum, it) => sum + (it.rating || 0),
      0,
    );
    const averageRating =
      allForStats.length > 0
        ? (totalRatings / allForStats.length).toFixed(1)
        : '5.0';

    return {
      feedbacks,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      stats: {
        totalFeedback: allForStats.length,
        averageRating,
      },
    };
  }

  // ==================== STORE ADDRESSES (store_settings) ====================

  async getStoreAddress() {
    const addresses = await this.prisma.store_settings.findMany({
      orderBy: [{ is_primary: 'desc' }, { id: 'asc' }],
    });

    const activeConfigured = addresses.filter(
      (b) => b.is_active && b.street_address && b.postal_code && b.city,
    );
    const primaryAddress =
      activeConfigured.find((b) => b.is_primary) ||
      activeConfigured[0] ||
      addresses[0] ||
      null;

    return {
      is_configured: activeConfigured.length > 0,
      address: primaryAddress,
      addresses,
    };
  }

  async updateStoreAddress(dto: UpsertStoreAddressDto) {
    const primary = await this.prisma.store_settings.findFirst({
      orderBy: [{ is_primary: 'desc' }, { id: 'asc' }],
    });

    if (primary) {
      await this.prisma.store_settings.update({
        where: { id: primary.id },
        data: { ...dto, updated_at: new Date() },
      });
    } else {
      await this.prisma.store_settings.create({
        data: { ...dto, is_primary: true, is_active: true },
      });
    }

    return this.getStoreAddress();
  }

  async createStoreBranch(dto: UpsertStoreAddressDto) {
    return this.executeBranchMutation(async () => {
      const count = await this.prisma.store_settings.count();
      const shouldBePrimary = dto.is_primary || count === 0;

      if (shouldBePrimary) {
        await this.prisma.store_settings.updateMany({
          data: { is_primary: false },
        });
      }

      return this.prisma.store_settings.create({
        data: {
          ...dto,
          is_primary: shouldBePrimary,
          is_active: dto.is_active ?? true,
        },
      });
    });
  }

  async updateStoreBranch(id: number, dto: UpsertStoreAddressDto) {
    return this.executeBranchMutation(async () => {
      if (dto.is_primary) {
        await this.prisma.store_settings.updateMany({
          where: { id: { not: id } },
          data: { is_primary: false },
        });
      }

      return this.prisma.store_settings.update({
        where: { id },
        data: { ...dto, updated_at: new Date() },
      });
    });
  }

  async setPrimaryStoreBranch(id: number) {
    return this.executeBranchMutation(async () => {
      const [, updated] = await this.prisma.$transaction([
        this.prisma.store_settings.updateMany({
          data: { is_primary: false },
        }),
        this.prisma.store_settings.update({
          where: { id },
          data: { is_primary: true, is_active: true, updated_at: new Date() },
        }),
      ]);
      return updated;
    });
  }

  async toggleStoreBranchActive(id: number) {
    return this.executeBranchMutation(async () => {
      const existing = await this.prisma.store_settings.findUnique({
        where: { id },
      });
      if (!existing) return null;

      return this.prisma.store_settings.update({
        where: { id },
        data: { is_active: !existing.is_active, updated_at: new Date() },
      });
    });
  }

  async deleteStoreBranch(id: number) {
    try {
      await this.prisma.store_settings.delete({ where: { id } });
      return this.getStoreAddress();
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Cabang toko tidak ditemukan');
      }
      throw err;
    }
  }

  // ==================== PRIVATE HELPERS ====================

  private buildVoucherCreateInput(
    dto: CreateVoucherDto,
  ): Prisma.vouchersCreateInput {
    const discountLabel = dto.discount || '15%';
    const discountValue = parseInt(discountLabel.replace(/[^\d]/g, ''), 10) || 0;
    const targetUserId = dto.target_user_id ?? null;

    return {
      code: dto.code,
      description: dto.desc || 'Promo Diskon Spesial',
      discount_type: dto.type || 'Persentase (%)',
      discount_label: discountLabel,
      discount_value: discountValue,
      min_purchase: dto.min_purchase ?? 0,
      quota: dto.quota ?? null,
      period_label: dto.period || 'Always On',
      is_active: true,
      distribution_type:
        dto.distribution_type || (targetUserId ? 'manual_user' : 'all_users'),
      target_user_id: targetUserId,
      ...(targetUserId && {
        user_vouchers: {
          create: {
            user_id: targetUserId,
            is_used: false,
          },
        },
      }),
    };
  }

  private buildVoucherUpdateInput(
    dto: UpdateVoucherDto,
  ): Prisma.vouchersUpdateInput {
    const discountValue =
      dto.discount !== undefined
        ? parseInt(dto.discount.replace(/[^\d]/g, ''), 10) || 0
        : undefined;

    return {
      ...(dto.code !== undefined && { code: dto.code }),
      ...(dto.desc !== undefined && { description: dto.desc }),
      ...(dto.type !== undefined && { discount_type: dto.type }),
      ...(dto.discount !== undefined && {
        discount_label: dto.discount,
        discount_value: discountValue,
      }),
      ...(dto.min_purchase !== undefined && { min_purchase: dto.min_purchase }),
      ...(dto.quota !== undefined && { quota: dto.quota }),
      ...(dto.period !== undefined && { period_label: dto.period }),
      ...(dto.distribution_type !== undefined && {
        distribution_type: dto.distribution_type,
      }),
      ...(dto.target_user_id !== undefined && {
        target_user_id: dto.target_user_id,
      }),
    };
  }

  private handleDuplicateVoucherError(err: any, code?: string): never {
    if (
      err?.code === 'P2002' ||
      err?.code === 'P2010' ||
      String(err?.message || '').includes('duplicate key')
    ) {
      throw new ConflictException(`Kode voucher '${code}' sudah ada`);
    }
    throw err;
  }

  private async executeBranchMutation(
    action: () => Promise<store_settings | null>,
  ) {
    try {
      const branch = await action();
      if (!branch) throw new NotFoundException('Cabang toko tidak ditemukan');
      const overview = await this.getStoreAddress();
      return { ...overview, branch };
    } catch (err: any) {
      if (err?.code === 'P2025') {
        throw new NotFoundException('Cabang toko tidak ditemukan');
      }
      throw err;
    }
  }
}