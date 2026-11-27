import prisma from "../../config/prisma.js";
import { status as PrismaOrderStatus } from "@prisma/client";
import {
  countAuditLogsFromEs,
  fetchRecentSecurityAlertsFromEs,
  mapEsAuditHitsWithActors,
  searchAuditLogsFromEs,
} from "../../utils/elasticsearchLogs.js";
import {
  CategoryRange,
  CreateVoucherInput,
  DashboardQueryOptions,
  SalesRange,
  SparklinePoint,
  StoreAddressRecord,
  TopProductsRange,
  UpsertStoreAddressInput,
  VoucherRecord,
} from "./admin.types.js";

const CONFIRMED_ORDER_STATUSES: PrismaOrderStatus[] = ["paid", "packing", "shipped", "completed"];
const CATEGORY_COLORS = ["#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe", "#1d4ed8"];

let ensureVouchersPromise: Promise<void> | null = null;
let ensureStoreSettingsPromise: Promise<void> | null = null;

const getDayKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getMonthKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
};

const DAY_SHORT_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTH_SHORT_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const calcGrowthPercent = (current: number, previous: number): number => {
  if (previous <= 0) {
    return current > 0 ? 100 : 0;
  }
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

const getRangeStartDate = (range: "weekly" | "monthly" | "quarterly" | "yearly" | "all"): Date | null => {
  const now = new Date();
  if (range === "weekly") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    return start;
  }
  if (range === "monthly") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 29);
    return start;
  }
  if (range === "quarterly") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 89);
    return start;
  }
  if (range === "yearly") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - 11, 1);
    return start;
  }
  return null;
};

const getPreviousRangeBounds = (
  range: "weekly" | "monthly" | "quarterly" | "yearly" | "all"
): { start: Date; end: Date } | null => {
  const currentStart = getRangeStartDate(range);
  if (!currentStart) return null;

  const end = new Date(currentStart);
  end.setMilliseconds(-1);

  const start = new Date(currentStart);
  if (range === "weekly") {
    start.setDate(start.getDate() - 7);
  } else if (range === "monthly") {
    start.setDate(start.getDate() - 30);
  } else if (range === "quarterly") {
    start.setDate(start.getDate() - 90);
  } else if (range === "yearly") {
    start.setFullYear(start.getFullYear() - 1);
  }
  return { start, end };
};

export class AdminModel {
  static async ensureVouchersTable(): Promise<void> {
    if (!ensureVouchersPromise) {
      ensureVouchersPromise = (async () => {
        await prisma.$executeRawUnsafe(`
          CREATE TABLE IF NOT EXISTS vouchers (
            id SERIAL PRIMARY KEY,
            code VARCHAR(50) UNIQUE NOT NULL,
            description VARCHAR(255) NOT NULL DEFAULT '',
            discount_type VARCHAR(50) NOT NULL DEFAULT 'Persentase (%)',
            discount_label VARCHAR(100) NOT NULL DEFAULT '15%',
            discount_value INT NOT NULL DEFAULT 0,
            max_discount INT NULL,
            min_purchase INT NOT NULL DEFAULT 0,
            quota INT NULL,
            period_label VARCHAR(100) NOT NULL DEFAULT 'Always On',
            valid_until TIMESTAMP NULL,
            is_active BOOLEAN NOT NULL DEFAULT true,
            distribution_type VARCHAR(30) NOT NULL DEFAULT 'all_users',
            target_user_id INT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
          );
        `);

        await prisma.$executeRawUnsafe(`ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS distribution_type VARCHAR(30) NOT NULL DEFAULT 'all_users';`);
        await prisma.$executeRawUnsafe(`ALTER TABLE vouchers ADD COLUMN IF NOT EXISTS target_user_id INT NULL;`);

        await prisma.$executeRawUnsafe(`
          CREATE TABLE IF NOT EXISTS user_vouchers (
            id SERIAL PRIMARY KEY,
            user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            voucher_id INT NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
            is_used BOOLEAN NOT NULL DEFAULT false,
            used_at TIMESTAMP NULL,
            order_id INT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            CONSTRAINT user_vouchers_user_voucher_unique UNIQUE (user_id, voucher_id)
          );
        `);
        await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_user_vouchers_user ON user_vouchers(user_id);`);
        await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_user_vouchers_voucher ON user_vouchers(voucher_id);`);
        await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_user_vouchers_order ON user_vouchers(order_id);`);

        const countRows = await prisma.$queryRawUnsafe<{ cnt: number }[]>(
          `SELECT COUNT(*)::int AS cnt FROM vouchers`
        );
        const totalExisting = countRows[0]?.cnt ?? 0;

        if (totalExisting === 0) {
          await prisma.$executeRawUnsafe(`
            INSERT INTO vouchers (
              code, description, discount_type, discount_label, discount_value, max_discount, min_purchase, quota, period_label, is_active
            ) VALUES
              ('STRT30', 'App Exclusive Drop', 'Persentase (%)', '30% (Max 500rb)', 30, 500000, 500000, 800, 'Always On', true),
              ('VIPFREESHIP', 'Tier Platinum Members', 'Ongkir Gratis', 'Flat Rp 100.000', 100000, 100000, 300000, NULL, 'Permanen (Always On)', true),
              ('NEWMEMBER50', 'Welcome Streetwear Bonus', 'Nominal Tetap', 'Rp 50.000', 50000, 50000, 250000, 500, '31 Des 2026', true)
            ON CONFLICT (code) DO NOTHING;
          `);
        }
      })().catch((err) => {
        ensureVouchersPromise = null;
        throw err;
      });
    }
    return ensureVouchersPromise;
  }

  static async getDashboardStats(options: DashboardQueryOptions) {
    const salesRange: SalesRange = options.salesRange || "weekly";
    const categoryRange: CategoryRange = options.categoryRange || "monthly";
    const topRange: TopProductsRange = options.topRange || "weekly";
    const orderStatus = options.orderStatus || "all";
    const search = options.search?.trim() || "";

    const now = new Date();
    const todayEnd = new Date(now);
    todayEnd.setHours(23, 59, 59, 999);

    const sevenDaysStart = new Date(now);
    sevenDaysStart.setHours(0, 0, 0, 0);
    sevenDaysStart.setDate(sevenDaysStart.getDate() - 6);

    const fourteenDaysStart = new Date(sevenDaysStart);
    fourteenDaysStart.setDate(fourteenDaysStart.getDate() - 7);

    const salesStart = getRangeStartDate(salesRange) || new Date(0);
    const prevSalesBounds = getPreviousRangeBounds(salesRange);
    const earliestSalesFetch = prevSalesBounds && prevSalesBounds.start < fourteenDaysStart
      ? prevSalesBounds.start
      : fourteenDaysStart < salesStart
      ? fourteenDaysStart
      : salesStart;

    const categoryStart = getRangeStartDate(categoryRange);
    const prevCategoryBounds = getPreviousRangeBounds(categoryRange);
    const topStart = getRangeStartDate(topRange);

    const recentOrderWhere: any = {};
    if (orderStatus && orderStatus.toLowerCase() !== "all" && orderStatus.toLowerCase() !== "semua") {
      recentOrderWhere.status = orderStatus.toLowerCase() as PrismaOrderStatus;
    }
    if (search) {
      recentOrderWhere.OR = [
        { order_number: { contains: search, mode: "insensitive" } },
        { shipping_recipient_name: { contains: search, mode: "insensitive" } },
        { order_items: { some: { product_name: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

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
      esAuditResult,
      successAuditCount,
      securityAlertsRaw,
      searchResults,
      allFinanceOrders,
    ] = await Promise.all([
      prisma.orders.groupBy({
        by: ["status"],
        _count: { id: true },
        _sum: { total_amount: true },
      }),
      prisma.orders.findMany({
        where: { created_at: { gte: earliestSalesFetch } },
        select: {
          id: true,
          total_amount: true,
          status: true,
          created_at: true,
          order_items: { select: { quantity: true } },
        },
      }),
      prisma.products.count({ where: { deleted_at: null } }),
      prisma.categories.count({ where: { deleted_at: null } }),
      prisma.product_variants.findMany({
        where: { deleted_at: null, stock: { lte: 5 } },
        take: 6,
        orderBy: { stock: "asc" },
        include: {
          products: { select: { id: true, name: true, sku: true, deleted_at: true } },
        },
      }),
      prisma.products.findMany({
        where: { deleted_at: null, created_at: { gte: fourteenDaysStart } },
        select: { id: true, created_at: true },
      }),
      prisma.users.count({ where: { deleted_at: null, role: "user" } }),
      prisma.users.findMany({
        where: { deleted_at: null, role: "user", created_at: { gte: fourteenDaysStart } },
        select: { id: true, created_at: true },
      }),
      prisma.categories.findMany({
        where: { deleted_at: null },
        select: { id: true, name: true, slug: true },
        orderBy: { id: "asc" },
      }),
      prisma.order_items.findMany({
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
        ? prisma.order_items.aggregate({
            where: {
              orders: {
                status: { in: CONFIRMED_ORDER_STATUSES },
                created_at: { gte: prevCategoryBounds.start, lte: prevCategoryBounds.end },
              },
            },
            _sum: { quantity: true },
          })
        : Promise.resolve({ _sum: { quantity: 0 } }),
      prisma.order_items.aggregate({
        where: {
          orders: { status: { in: CONFIRMED_ORDER_STATUSES } },
        },
        _sum: { quantity: true },
      }),
      prisma.order_items.groupBy({
        by: ["product_id"],
        where: {
          orders: {
            status: { in: CONFIRMED_ORDER_STATUSES },
            ...(topStart ? { created_at: { gte: topStart } } : {}),
          },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
      prisma.orders.findMany({
        where: recentOrderWhere,
        take: 5,
        orderBy: { created_at: "desc" },
        include: {
          order_items: {
            orderBy: { id: "asc" },
            include: {
              products: { select: { id: true, name: true, img_url: true } },
            },
          },
        },
      }),
      prisma.users.findMany({
        where: { role: "admin", deleted_at: null },
        select: {
          id: true,
          name: true,
          email: true,
          avatar_url: true,
          is_two_factor_enabled: true,
          created_at: true,
        },
        orderBy: { id: "asc" },
      }),
      searchAuditLogsFromEs({ limit: 10, offset: 0 }),
      countAuditLogsFromEs({ maxStatusExclusive: 400 }),
      fetchRecentSecurityAlertsFromEs({ since: twentyFourHoursAgo, limit: 5 }),
      (search
        ? Promise.all([
            prisma.products.findMany({
              where: {
                deleted_at: null,
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { sku: { contains: search, mode: "insensitive" } },
                ],
              },
              take: 5,
              select: { id: true, name: true, sku: true, price: true, img_url: true },
            }),
            prisma.orders.findMany({
              where: {
                OR: [
                  { order_number: { contains: search, mode: "insensitive" } },
                  { shipping_recipient_name: { contains: search, mode: "insensitive" } },
                ],
              },
              take: 5,
              orderBy: { created_at: "desc" },
              select: { id: true, order_number: true, status: true, total_amount: true, created_at: true },
            }),
            prisma.users.findMany({
              where: {
                deleted_at: null,
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { email: { contains: search, mode: "insensitive" } },
                ],
              },
              take: 5,
              select: { id: true, name: true, email: true, role: true },
            }),
          ])
        : Promise.resolve([[], [], []])) as Promise<[any[], any[], any[]]>,
      prisma.orders.findMany({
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

    // 1. Order Status Breakdown & Total Revenue / Orders
    let totalRevenue = 0;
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
      const s = String(grp.status || "pending").toLowerCase();
      const cnt = grp._count.id;
      const sum = Number(grp._sum.total_amount || 0);
      totalOrders += cnt;
      statusBreakdown[s] = (statusBreakdown[s] || 0) + cnt;
      if (CONFIRMED_ORDER_STATUSES.includes(s as PrismaOrderStatus)) {
        totalRevenue += sum;
      }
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

    let revLast7 = 0;
    let revPrev7 = 0;
    let ordersLast7 = 0;
    let ordersPrev7 = 0;
    let unitsLast7 = 0;
    let unitsPrev7 = 0;

    for (const o of recentTimelineOrders) {
      if (!o.created_at) continue;
      const created = new Date(o.created_at);
      const isConfirmed = CONFIRMED_ORDER_STATUSES.includes(o.status as PrismaOrderStatus);
      const amt = Number(o.total_amount || 0);
      const orderUnits = ((o as any).order_items || []).reduce(
        (sum: number, it: any) => sum + Number(it.quantity || 0),
        0
      );

      if (created >= sevenDaysStart) {
        ordersLast7 += 1;
        if (isConfirmed) {
          revLast7 += amt;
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
          revPrev7 += amt;
          unitsPrev7 += orderUnits;
        }
      }
    }

    const productsLast7 = recentProducts.filter((p) => p.created_at && new Date(p.created_at) >= sevenDaysStart).length;
    const productsPrev7 = recentProducts.filter(
      (p) => p.created_at && new Date(p.created_at) >= fourteenDaysStart && new Date(p.created_at) < sevenDaysStart
    ).length;

    const customersLast7 = recentCustomers.filter((u) => u.created_at && new Date(u.created_at) >= sevenDaysStart).length;
    const customersPrev7 = recentCustomers.filter(
      (u) => u.created_at && new Date(u.created_at) >= fourteenDaysStart && new Date(u.created_at) < sevenDaysStart
    ).length;

    const productsAddedByDay = new Map<string, number>();
    const customersAddedByDay = new Map<string, number>();
    for (const key of last7DaysKeys) {
      productsAddedByDay.set(key, 0);
      customersAddedByDay.set(key, 0);
    }
    for (const p of recentProducts) {
      if (p.created_at) {
        const k = getDayKey(new Date(p.created_at));
        if (productsAddedByDay.has(k)) productsAddedByDay.set(k, (productsAddedByDay.get(k) || 0) + 1);
      }
    }
    for (const u of recentCustomers) {
      if (u.created_at) {
        const k = getDayKey(new Date(u.created_at));
        if (customersAddedByDay.has(k)) customersAddedByDay.set(k, (customersAddedByDay.get(k) || 0) + 1);
      }
    }

    // Cumulative sparkline for stock/catalog & customers so sparkline reflects real running total over last 7 days
    let runningProducts = Math.max(0, totalProducts - productsLast7);
    const productsSparkline: SparklinePoint[] = last7DaysKeys.map((k) => {
      runningProducts += productsAddedByDay.get(k) || 0;
      return { val: runningProducts };
    });

    let runningCustomers = Math.max(0, activeCustomers - customersLast7);
    const customersSparkline: SparklinePoint[] = last7DaysKeys.map((k) => {
      runningCustomers += customersAddedByDay.get(k) || 0;
      return { val: runningCustomers };
    });

    const revenueSparkline: SparklinePoint[] = last7DaysKeys.map((k) => ({
      val: revenueByDayMap.get(k) || 0,
    }));
    const ordersSparkline: SparklinePoint[] = last7DaysKeys.map((k) => ({
      val: ordersByDayMap.get(k) || 0,
    }));
    const unitsSoldSparkline: SparklinePoint[] = last7DaysKeys.map((k) => ({
      val: unitsByDayMap.get(k) || 0,
    }));

    // 2b. Detailed Financial Breakdown (Bersih Toko, Nilai Kotor, Beban Promo, Kewajiban Kurir)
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
        (sum: number, it: any) => sum + Number(it.price || 0) * (Number(it.quantity) || 1),
        0
      );
      const shippingCost = Number(o.shipping_cost || 0);
      const grossAmount = itemsSubtotal + shippingCost;
      const netPaid = Number(o.total_amount || 0);
      const discountVal = Number(o.discount_amount || 0);
      const pointsVal = Number(o.points_discount || 0);
      const promoExpense = discountVal + pointsVal > 0 ? discountVal + pointsVal : Math.max(0, grossAmount - netPaid);
      const isSubsidized = Boolean(o.shipping_voucher_code);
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
          if (netRevByDayMap.has(key)) netRevByDayMap.set(key, (netRevByDayMap.get(key) || 0) + storeNet);
          if (grossByDayMap.has(key)) grossByDayMap.set(key, (grossByDayMap.get(key) || 0) + grossAmount);
          if (promoByDayMap.has(key)) promoByDayMap.set(key, (promoByDayMap.get(key) || 0) + promoExpense);
          if (courierByDayMap.has(key)) courierByDayMap.set(key, (courierByDayMap.get(key) || 0) + courierObligation);
        } else if (created >= fourteenDaysStart && created < sevenDaysStart) {
          netRevPrev7 += storeNet;
          grossPrev7 += grossAmount;
          promoPrev7 += promoExpense;
          courierPrev7 += courierObligation;
        }
      }
    }

    const netRevenueSparkline: SparklinePoint[] = last7DaysKeys.map((k) => ({
      val: netRevByDayMap.get(k) || 0,
    }));
    const grossSalesSparkline: SparklinePoint[] = last7DaysKeys.map((k) => ({
      val: grossByDayMap.get(k) || 0,
    }));
    const promoExpenseSparkline: SparklinePoint[] = last7DaysKeys.map((k) => ({
      val: promoByDayMap.get(k) || 0,
    }));
    const courierSparkline: SparklinePoint[] = last7DaysKeys.map((k) => ({
      val: courierByDayMap.get(k) || 0,
    }));

    // 3. Sales Area Chart Series
    const salesSeries: { label: string; sales: number; orders: number }[] = [];
    const salesBuckets = new Map<string, { label: string; sales: number; orders: number }>();

    if (salesRange === "weekly") {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const key = getDayKey(d);
        salesBuckets.set(key, { label: DAY_SHORT_NAMES[d.getDay()], sales: 0, orders: 0 });
      }
    } else if (salesRange === "monthly") {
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
        salesBuckets.set(key, { label: MONTH_SHORT_NAMES[d.getMonth()], sales: 0, orders: 0 });
      }
    }

    let currentRangeTotalSales = 0;
    let prevRangeTotalSales = 0;

    for (const o of recentTimelineOrders) {
      if (!o.created_at) continue;
      if (!CONFIRMED_ORDER_STATUSES.includes(o.status as PrismaOrderStatus)) continue;
      const created = new Date(o.created_at);
      const amt = Number(o.total_amount || 0);

      if (created >= salesStart) {
        currentRangeTotalSales += amt;
        const key = salesRange === "yearly" ? getMonthKey(created) : getDayKey(created);
        const bucket = salesBuckets.get(key);
        if (bucket) {
          bucket.sales += amt;
          bucket.orders += 1;
        }
      } else if (prevSalesBounds && created >= prevSalesBounds.start && created <= prevSalesBounds.end) {
        prevRangeTotalSales += amt;
      }
    }

    salesSeries.push(...salesBuckets.values());
    const peakPoint = salesSeries.reduce(
      (best, item) => (item.sales > best.sales ? item : best),
      salesSeries[0] || { label: "-", sales: 0, orders: 0 }
    );

    // 4. Category Sales (Donut Chart)
    const catMap = new Map<
      number,
      { categoryId: number; category: string; label: string; revenue: number; units: number }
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
      const catName = item.products?.categories?.name || "Lainnya";
      const units = Number(item.quantity || 0);
      const rev = Number(item.price || 0) * units;
      rangeCategoryUnits += units;
      rangeCategoryRevenue += rev;

      if (catId && catMap.has(catId)) {
        const entry = catMap.get(catId)!;
        entry.units += units;
        entry.revenue += rev;
      } else if (catId) {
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
        percentage: rangeCategoryUnits > 0 ? Math.round((cat.units / rangeCategoryUnits) * 100) : 0,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }));

    const prevCatUnits = Number(prevCategoryOrderItems._sum.quantity || 0);
    const categoryGrowth = categoryRange === "all" ? 0 : calcGrowthPercent(rangeCategoryUnits, prevCatUnits);

    // 5. Top Products (from order_items grouped by product_id)
    const topProdIds = topOrderItems.map((t) => t.product_id);
    const topProductsMeta =
      topProdIds.length > 0
        ? await prisma.products.findMany({
            where: { id: { in: topProdIds } },
            select: { id: true, name: true, sku: true, price: true, img_url: true },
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
    const recentUserIds = Array.from(new Set(recentOrdersRaw.map((o) => o.user_id)));
    const recentUsers =
      recentUserIds.length > 0
        ? await prisma.users.findMany({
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
        status: o.status || "pending",
        total_amount: Number(o.total_amount),
        customer_name: o.shipping_recipient_name || user?.name || "Pelanggan",
        customer_email: user?.email || "",
        items_count: o.order_items.reduce((sum, it) => sum + Number(it.quantity || 0), 0),
        primary_product: firstItem
          ? {
              id: firstItem.product_id,
              name: firstItem.product_name || firstItem.products?.name || "Produk",
              img_url: firstItem.products?.img_url || "",
            }
          : null,
      };
    });

    // 7. Audit Logs & Admin Security Summary (dari Elasticsearch via Log Management)
    const totalAuditCount = esAuditResult.total;
    const verificationRate =
      totalAuditCount > 0 ? Number(((successAuditCount / totalAuditCount) * 100).toFixed(1)) : 100;

    const auditLogs = await mapEsAuditHitsWithActors(esAuditResult.hits);

    // 8. Real-time Notifications (orders/stock dari PostgreSQL, security alerts dari Elasticsearch)
    const notifications: {
      id: string;
      type: "order" | "stock" | "security";
      title: string;
      description: string;
      created_at: string;
    }[] = [];

    if ((statusBreakdown.pending || 0) > 0) {
      notifications.push({
        id: "notif-pending-orders",
        type: "order",
        title: `${statusBreakdown.pending} Pesanan Menunggu Pembayaran`,
        description: "Pantau konfirmasi pembayaran di Kelola Pesanan.",
        created_at: now.toISOString(),
      });
    }
    if ((statusBreakdown.paid || 0) > 0) {
      notifications.push({
        id: "notif-paid-orders",
        type: "order",
        title: `${statusBreakdown.paid} Pesanan Siap Dikirim`,
        description: "Segera input nomor resi pengiriman untuk pesanan berstatus Paid.",
        created_at: now.toISOString(),
      });
    }
    for (const v of lowStockVariants) {
      if (!v.products || v.products.deleted_at) continue;
      notifications.push({
        id: `notif-stock-${v.id}`,
        type: "stock",
        title: `Stok Menipis: ${v.products.name} (Size ${v.size})`,
        description: `Sisa ${v.stock} unit (${v.products.sku})`,
        created_at: now.toISOString(),
      });
    }
    for (const alert of securityAlertsRaw) {
      notifications.push({
        id: `notif-sec-${alert.id}`,
        type: "security",
        title: `HTTP ${alert.status_code}: ${alert.action}`,
        description: `Path ${alert.path}`,
        created_at: (alert.created_at || now).toISOString(),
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
        lowStockCount: lowStockVariants.filter((v) => v.products && !v.products.deleted_at).length,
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
        growthPercent: calcGrowthPercent(currentRangeTotalSales, prevRangeTotalSales),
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
        verificationRate,
        totalAuditLogs: totalAuditCount,
        admins: adminUsers,
      },
      auditLogs,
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

  static async getAuditLogs(limit: number = 50, offset: number = 0) {
    const { total, hits } = await searchAuditLogsFromEs({ limit, offset });
    const logs = await mapEsAuditHitsWithActors(hits);

    return {
      total,
      logs,
    };
  }

  static async getAllVouchers(): Promise<VoucherRecord[]> {
    await AdminModel.ensureVouchersTable();

    const [vouchers, usageCounts, shippingUsageCounts] = await Promise.all([
      prisma.$queryRawUnsafe<any[]>(
        `SELECT id, code, description, discount_type, discount_label, discount_value, max_discount, min_purchase, quota, period_label, valid_until, is_active, distribution_type, target_user_id, created_at
         FROM vouchers
         ORDER BY created_at DESC, id DESC`
      ),
      prisma.orders.groupBy({
        by: ["voucher_code"],
        where: {
          voucher_code: { not: null },
          status: { not: "cancel" },
        },
        _count: { id: true },
      }),
      prisma.orders.groupBy({
        by: ["shipping_voucher_code"],
        where: {
          shipping_voucher_code: { not: null },
          status: { not: "cancel" },
        },
        _count: { id: true },
      }),
    ]);

    const usageMap = new Map<string, number>();
    for (const row of usageCounts) {
      if (row.voucher_code) {
        usageMap.set(row.voucher_code.toUpperCase(), row._count.id);
      }
    }
    for (const row of shippingUsageCounts) {
      if (row.shipping_voucher_code) {
        const code = row.shipping_voucher_code.toUpperCase();
        usageMap.set(code, (usageMap.get(code) || 0) + row._count.id);
      }
    }

    return vouchers.map((v) => ({
      id: Number(v.id),
      code: String(v.code),
      description: String(v.description || ""),
      discount_type: String(v.discount_type || "Persentase (%)"),
      discount_label: String(v.discount_label || ""),
      discount_value: Number(v.discount_value || 0),
      max_discount: v.max_discount !== null && v.max_discount !== undefined ? Number(v.max_discount) : null,
      min_purchase: Number(v.min_purchase || 0),
      quota: v.quota !== null && v.quota !== undefined ? Number(v.quota) : null,
      period_label: String(v.period_label || "Always On"),
      valid_until: v.valid_until ? new Date(v.valid_until) : null,
      is_active: Boolean(v.is_active),
      distribution_type: String(v.distribution_type || "all_users"),
      target_user_id: v.target_user_id ? Number(v.target_user_id) : null,
      created_at: new Date(v.created_at),
      used_count: usageMap.get(String(v.code).toUpperCase()) || 0,
    }));
  }

  static async getVouchersPaginated(options?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ vouchers: VoucherRecord[]; total: number; page: number; totalPages: number }> {
    await AdminModel.ensureVouchersTable();
    const page = options?.page ? Math.max(1, Number(options.page)) : 1;
    const limit = options?.limit ? Math.max(1, Number(options.limit)) : 10;
    const offset = (page - 1) * limit;
    const search = options?.search ? options.search.trim() : "";

    let whereSql = "";
    const params: any[] = [];
    if (search) {
      whereSql = "WHERE code ILIKE $1 OR description ILIKE $1";
      params.push(`%${search}%`);
    }

    const countSql = `SELECT count(*)::int as total FROM vouchers ${whereSql}`;
    const dataSql = `SELECT id, code, description, discount_type, discount_label, discount_value, max_discount, min_purchase, quota, period_label, valid_until, is_active, distribution_type, target_user_id, created_at
       FROM vouchers
       ${whereSql}
       ORDER BY created_at DESC, id DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;

    const [vouchers, countRes, usageCounts] = await Promise.all([
      prisma.$queryRawUnsafe<any[]>(dataSql, ...params, limit, offset),
      prisma.$queryRawUnsafe<any[]>(countSql, ...params),
      prisma.orders.groupBy({
        by: ["voucher_code"],
        where: {
          voucher_code: { not: null },
          status: { not: "cancel" },
        },
        _count: { id: true },
      }),
    ]);

    const total = countRes[0]?.total || 0;
    const usageMap = new Map<string, number>();
    for (const row of usageCounts) {
      if (row.voucher_code) {
        usageMap.set(row.voucher_code.toUpperCase(), row._count.id);
      }
    }

    const formattedVouchers = vouchers.map((v) => ({
      id: Number(v.id),
      code: String(v.code),
      description: String(v.description || ""),
      discount_type: String(v.discount_type || "Persentase (%)"),
      discount_label: String(v.discount_label || ""),
      discount_value: Number(v.discount_value || 0),
      max_discount: v.max_discount !== null && v.max_discount !== undefined ? Number(v.max_discount) : null,
      min_purchase: Number(v.min_purchase || 0),
      quota: v.quota !== null && v.quota !== undefined ? Number(v.quota) : null,
      period_label: String(v.period_label || "Always On"),
      valid_until: v.valid_until ? new Date(v.valid_until) : null,
      is_active: Boolean(v.is_active),
      distribution_type: String(v.distribution_type || "all_users"),
      target_user_id: v.target_user_id ? Number(v.target_user_id) : null,
      created_at: new Date(v.created_at),
      used_count: usageMap.get(String(v.code).toUpperCase()) || 0,
    }));

    return {
      vouchers: formattedVouchers,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  static async createVoucher(input: CreateVoucherInput): Promise<VoucherRecord> {
    await AdminModel.ensureVouchersTable();

    const cleanCode = input.code.trim().toUpperCase();
    const cleanDesc = (input.desc || "Promo Diskon Spesial").trim();
    const cleanType = (input.type || "Persentase (%)").trim();
    const cleanDiscountLabel = (input.discount || "15%").trim();
    const cleanPeriod = (input.period || "Always On").trim();
    const distType = input.distribution_type || (input.target_user_id ? "manual_user" : "all_users");
    const targetUserId = input.target_user_id ? Number(input.target_user_id) : null;

    const parsedNumeric = parseInt(cleanDiscountLabel.replace(/[^\d]/g, ""), 10) || 0;
    const parsedQuota =
      input.quota !== undefined && input.quota !== null && String(input.quota).trim() !== ""
        ? parseInt(String(input.quota), 10) || null
        : null;
    const minPurchase = Number(input.min_purchase || 0);

    const rows = await prisma.$queryRawUnsafe<any[]>(
      `INSERT INTO vouchers (
         code, description, discount_type, discount_label, discount_value, min_purchase, quota, period_label, is_active, distribution_type, target_user_id
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, $9, $10)
       RETURNING id, code, description, discount_type, discount_label, discount_value, max_discount, min_purchase, quota, period_label, valid_until, is_active, distribution_type, target_user_id, created_at`,
      cleanCode,
      cleanDesc,
      cleanType,
      cleanDiscountLabel,
      parsedNumeric,
      minPurchase,
      parsedQuota,
      cleanPeriod,
      distType,
      targetUserId
    );

    const v = rows[0];

    // Jika voucher ditargetkan ke user tertentu, langsung daftarkan di user_vouchers
    if (targetUserId) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO user_vouchers (user_id, voucher_id, is_used)
         VALUES ($1, $2, false)
         ON CONFLICT (user_id, voucher_id) DO NOTHING`,
        targetUserId,
        Number(v.id)
      );
    }

    return {
      id: Number(v.id),
      code: String(v.code),
      description: String(v.description || ""),
      discount_type: String(v.discount_type),
      discount_label: String(v.discount_label),
      discount_value: Number(v.discount_value || 0),
      max_discount: v.max_discount !== null ? Number(v.max_discount) : null,
      min_purchase: Number(v.min_purchase || 0),
      quota: v.quota !== null ? Number(v.quota) : null,
      period_label: String(v.period_label),
      valid_until: v.valid_until ? new Date(v.valid_until) : null,
      is_active: Boolean(v.is_active),
      distribution_type: String(v.distribution_type || distType),
      target_user_id: v.target_user_id ? Number(v.target_user_id) : targetUserId,
      created_at: new Date(v.created_at),
      used_count: 0,
    };
  }

  static async updateVoucher(voucherId: number, input: Partial<CreateVoucherInput>): Promise<VoucherRecord | null> {
    await AdminModel.ensureVouchersTable();

    const cleanCode = input.code !== undefined ? input.code.trim().toUpperCase() : undefined;
    const cleanDesc = (input.desc ?? (input as any).description) !== undefined ? String(input.desc ?? (input as any).description).trim() : undefined;
    const cleanType = (input.type ?? (input as any).discountType) !== undefined ? String(input.type ?? (input as any).discountType).trim() : undefined;
    const cleanDiscountLabel = (input.discount ?? (input as any).discountLabel) !== undefined ? String(input.discount ?? (input as any).discountLabel).trim() : undefined;
    const cleanPeriod = (input.period ?? (input as any).periodLabel) !== undefined ? String(input.period ?? (input as any).periodLabel).trim() : undefined;
    const parsedNumeric = cleanDiscountLabel !== undefined ? parseInt(cleanDiscountLabel.replace(/[^\d]/g, ""), 10) || 0 : undefined;
    const parsedQuota =
      input.quota !== undefined
        ? input.quota !== null && String(input.quota).trim() !== ""
          ? parseInt(String(input.quota), 10) || null
          : null
        : undefined;

    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (cleanCode !== undefined) {
      updates.push(`code = $${idx++}`);
      values.push(cleanCode);
    }
    if (cleanDesc !== undefined) {
      updates.push(`description = $${idx++}`);
      values.push(cleanDesc);
    }
    if (cleanType !== undefined) {
      updates.push(`discount_type = $${idx++}`);
      values.push(cleanType);
    }
    if (cleanDiscountLabel !== undefined) {
      updates.push(`discount_label = $${idx++}`);
      values.push(cleanDiscountLabel);
      if (parsedNumeric !== undefined) {
        updates.push(`discount_value = $${idx++}`);
        values.push(parsedNumeric);
      }
    }
    if (parsedQuota !== undefined) {
      updates.push(`quota = $${idx++}`);
      values.push(parsedQuota);
    }
    if (cleanPeriod !== undefined) {
      updates.push(`period_label = $${idx++}`);
      values.push(cleanPeriod);
    }

    if (updates.length === 0) {
      const rows = await prisma.$queryRawUnsafe<any[]>(
        `SELECT id, code, description, discount_type, discount_label, discount_value, max_discount, min_purchase, quota, period_label, valid_until, is_active, created_at FROM vouchers WHERE id = $1`,
        voucherId
      );
      if (!rows || rows.length === 0) return null;
      const v = rows[0];
      const usedCount = await prisma.orders.count({
        where: { voucher_code: String(v.code), status: { not: "cancel" } },
      });
      return {
        id: Number(v.id),
        code: String(v.code),
        description: String(v.description || ""),
        discount_type: String(v.discount_type),
        discount_label: String(v.discount_label),
        discount_value: Number(v.discount_value || 0),
        max_discount: v.max_discount !== null ? Number(v.max_discount) : null,
        min_purchase: Number(v.min_purchase || 0),
        quota: v.quota !== null ? Number(v.quota) : null,
        period_label: String(v.period_label),
        valid_until: v.valid_until ? new Date(v.valid_until) : null,
        is_active: Boolean(v.is_active),
        created_at: new Date(v.created_at),
        used_count: usedCount,
      };
    }

    values.push(voucherId);
    const query = `UPDATE vouchers
       SET ${updates.join(", ")}
       WHERE id = $${idx}
       RETURNING id, code, description, discount_type, discount_label, discount_value, max_discount, min_purchase, quota, period_label, valid_until, is_active, created_at`;

    const rows = await prisma.$queryRawUnsafe<any[]>(query, ...values);
    if (!rows || rows.length === 0) return null;

    const v = rows[0];
    const usedCount = await prisma.orders.count({
      where: { voucher_code: String(v.code), status: { not: "cancel" } },
    });

    return {
      id: Number(v.id),
      code: String(v.code),
      description: String(v.description || ""),
      discount_type: String(v.discount_type),
      discount_label: String(v.discount_label),
      discount_value: Number(v.discount_value || 0),
      max_discount: v.max_discount !== null ? Number(v.max_discount) : null,
      min_purchase: Number(v.min_purchase || 0),
      quota: v.quota !== null ? Number(v.quota) : null,
      period_label: String(v.period_label),
      valid_until: v.valid_until ? new Date(v.valid_until) : null,
      is_active: Boolean(v.is_active),
      created_at: new Date(v.created_at),
      used_count: usedCount,
    };
  }

  static async toggleVoucherStatus(voucherId: number): Promise<VoucherRecord | null> {
    await AdminModel.ensureVouchersTable();

    const rows = await prisma.$queryRawUnsafe<any[]>(
      `UPDATE vouchers
       SET is_active = NOT is_active
       WHERE id = $1
       RETURNING id, code, description, discount_type, discount_label, discount_value, max_discount, min_purchase, quota, period_label, valid_until, is_active, created_at`,
      voucherId
    );

    if (!rows || rows.length === 0) return null;

    const v = rows[0];
    const usedCount = await prisma.orders.count({
      where: { voucher_code: String(v.code), status: { not: "cancel" } },
    });

    return {
      id: Number(v.id),
      code: String(v.code),
      description: String(v.description || ""),
      discount_type: String(v.discount_type),
      discount_label: String(v.discount_label),
      discount_value: Number(v.discount_value || 0),
      max_discount: v.max_discount !== null ? Number(v.max_discount) : null,
      min_purchase: Number(v.min_purchase || 0),
      quota: v.quota !== null ? Number(v.quota) : null,
      period_label: String(v.period_label),
      valid_until: v.valid_until ? new Date(v.valid_until) : null,
      is_active: Boolean(v.is_active),
      created_at: new Date(v.created_at),
      used_count: usedCount,
    };
  }

  static async deleteVoucher(voucherId: number): Promise<boolean> {
    await AdminModel.ensureVouchersTable();
    const rows = await prisma.$queryRawUnsafe<{ id: number }[]>(
      `DELETE FROM vouchers WHERE id = $1 RETURNING id`,
      voucherId
    );
    return rows.length > 0;
  }

  static async getCustomers(options?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ customers: any[]; total: number; page: number; totalPages: number }> {
    const page = options?.page ? Math.max(1, Number(options.page)) : 1;
    const limit = options?.limit ? Math.max(1, Number(options.limit)) : 10;
    const offset = (page - 1) * limit;
    const search = options?.search;

    const where: any = { role: "user", deleted_at: null };
    if (search && search.trim() !== "") {
      const term = search.trim();
      where.OR = [
        { name: { contains: term, mode: "insensitive" } },
        { email: { contains: term, mode: "insensitive" } },
        { phone: { contains: term, mode: "insensitive" } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.users.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { created_at: "desc" },
      }),
      prisma.users.count({ where }),
    ]);

    const userIds = users.map((u: any) => u.id);
    const [addresses, orders] = await Promise.all([
      userIds.length > 0
        ? prisma.addresses.findMany({
            where: { user_id: { in: userIds }, deleted_at: null },
            orderBy: [{ is_default: "desc" }, { id: "desc" }],
          })
        : [],
      userIds.length > 0
        ? prisma.orders.findMany({
            where: { user_id: { in: userIds } },
            select: { id: true, user_id: true, total_amount: true, status: true, created_at: true },
            orderBy: { created_at: "desc" },
          })
        : [],
    ]);

    const addressMap = new Map<number, any>();
    for (const addr of addresses) {
      if (!addressMap.has(addr.user_id)) {
        addressMap.set(addr.user_id, addr);
      }
    }

    const ordersByUserMap = new Map<number, any[]>();
    for (const ord of orders) {
      if (!ordersByUserMap.has(ord.user_id)) {
        ordersByUserMap.set(ord.user_id, []);
      }
      ordersByUserMap.get(ord.user_id)!.push(ord);
    }

    const formattedCustomers = users.map((u: any) => {
      const primaryAddress = addressMap.get(u.id);
      const userOrders = ordersByUserMap.get(u.id) || [];
      const validOrders = userOrders.filter((o: any) => o.status !== "cancel");
      const totalSpent = validOrders.reduce((sum: number, o: any) => sum + Number(o.total_amount || 0), 0);

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || primaryAddress?.phone || "-",
        avatar_url: u.avatar_url || null,
        city: primaryAddress?.city || primaryAddress?.district || "-",
        street_address: primaryAddress?.street_address || "-",
        province: primaryAddress?.province || "-",
        postal_code: primaryAddress?.postal_code || "-",
        total_orders: userOrders.length,
        total_spent: totalSpent,
        last_order_at: userOrders[0]?.created_at || null,
        created_at: u.created_at,
      };
    });

    return {
      customers: formattedCustomers,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  static async getFeedbacks(options?: {
    page?: number;
    limit?: number;
    category?: string;
  }): Promise<{
    feedbacks: any[];
    total: number;
    page: number;
    totalPages: number;
    stats: { totalFeedback: number; averageRating: string };
  }> {
    const page = options?.page ? Math.max(1, Number(options.page)) : 1;
    const limit = options?.limit ? Math.max(1, Number(options.limit)) : 6;
    const offset = (page - 1) * limit;

    const where: any = {};
    if (options?.category && options.category !== "Semua") {
      where.category = options.category;
    }

    const [feedbacks, total, allForStats] = await Promise.all([
      (prisma as any).feedbacks.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { created_at: "desc" },
        include: {
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar_url: true,
            },
          },
        },
      }),
      (prisma as any).feedbacks.count({ where }),
      (prisma as any).feedbacks.findMany({
        select: { rating: true, category: true },
      }),
    ]);

    const formatted = feedbacks.map((f: any) => ({
      id: f.id,
      user_id: f.user_id,
      user_name: f.users?.name || "Pelanggan Anonim",
      user_email: f.users?.email || "-",
      user_avatar: f.users?.avatar_url || null,
      rating: f.rating,
      category: f.category,
      message: f.message,
      created_at: f.created_at,
    }));

    const totalRatings = allForStats.reduce((sum: number, it: any) => sum + (it.rating || 0), 0);
    const averageRating = allForStats.length > 0 ? (totalRatings / allForStats.length).toFixed(1) : "5.0";

    return {
      feedbacks: formatted,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      stats: {
        totalFeedback: allForStats.length,
        averageRating,
      },
    };
  }

  static async ensureStoreSettingsTable(): Promise<void> {
    if (!ensureStoreSettingsPromise) {
      ensureStoreSettingsPromise = (async () => {
        await prisma.$executeRawUnsafe(`
          CREATE TABLE IF NOT EXISTS store_settings (
            id SERIAL PRIMARY KEY,
            store_name VARCHAR(120) NOT NULL DEFAULT 'NEXA Streetwear Store',
            contact_name VARCHAR(120) NOT NULL DEFAULT 'NEXA Streetwear Store',
            contact_phone VARCHAR(30) NOT NULL DEFAULT '',
            street_address TEXT NOT NULL DEFAULT '',
            district VARCHAR(100) NULL,
            city VARCHAR(100) NOT NULL DEFAULT '',
            province VARCHAR(100) NOT NULL DEFAULT '',
            postal_code VARCHAR(20) NOT NULL DEFAULT '',
            country VARCHAR(100) NOT NULL DEFAULT 'Indonesia',
            latitude DOUBLE PRECISION NULL,
            longitude DOUBLE PRECISION NULL,
            is_primary BOOLEAN NOT NULL DEFAULT false,
            is_active BOOLEAN NOT NULL DEFAULT true,
            updated_at TIMESTAMP NOT NULL DEFAULT NOW()
          );
        `);

        await prisma.$executeRawUnsafe(`
          ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS is_primary BOOLEAN NOT NULL DEFAULT false;
        `);
        await prisma.$executeRawUnsafe(`
          ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
        `);

        // Jika sudah ada cabang namun belum ada yang berstatus primary, promosikan yang pertama
        await prisma.$executeRawUnsafe(`
          UPDATE store_settings
          SET is_primary = true
          WHERE id = (SELECT id FROM store_settings ORDER BY id ASC LIMIT 1)
            AND NOT EXISTS (SELECT 1 FROM store_settings WHERE is_primary = true);
        `);
      })().catch((err) => {
        ensureStoreSettingsPromise = null;
        throw err;
      });
    }
    return ensureStoreSettingsPromise;
  }

  private static mapStoreAddressRow(r: any): StoreAddressRecord {
    return {
      id: Number(r.id),
      store_name: String(r.store_name || ""),
      contact_name: String(r.contact_name || ""),
      contact_phone: String(r.contact_phone || ""),
      street_address: String(r.street_address || ""),
      district: r.district ? String(r.district) : null,
      city: String(r.city || ""),
      province: String(r.province || ""),
      postal_code: String(r.postal_code || ""),
      country: String(r.country || "Indonesia"),
      latitude: r.latitude !== null && r.latitude !== undefined ? Number(r.latitude) : null,
      longitude: r.longitude !== null && r.longitude !== undefined ? Number(r.longitude) : null,
      is_primary: Boolean(r.is_primary),
      is_active: r.is_active !== undefined ? Boolean(r.is_active) : true,
      updated_at: new Date(r.updated_at),
    };
  }

  static async getAllStoreAddresses(): Promise<StoreAddressRecord[]> {
    await AdminModel.ensureStoreSettingsTable();
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT id, store_name, contact_name, contact_phone, street_address, district, city, province, postal_code, country, latitude, longitude, is_primary, is_active, updated_at
       FROM store_settings
       ORDER BY is_primary DESC, id ASC`
    );
    return (rows || []).map((r) => AdminModel.mapStoreAddressRow(r));
  }

  static async getStoreAddress(): Promise<StoreAddressRecord | null> {
    const all = await AdminModel.getAllStoreAddresses();
    return all.find((b) => b.is_primary && b.is_active) || all.find((b) => b.is_active) || all[0] || null;
  }

  static async createStoreAddress(input: UpsertStoreAddressInput): Promise<StoreAddressRecord> {
    await AdminModel.ensureStoreSettingsTable();
    const existingList = await AdminModel.getAllStoreAddresses();

    const storeName = input.store_name.trim();
    const contactName = input.contact_name.trim();
    const contactPhone = input.contact_phone.trim();
    const streetAddress = input.street_address.trim();
    const district = input.district ? input.district.trim() : null;
    const city = input.city.trim();
    const province = (input.province || "").trim();
    const postalCode = input.postal_code.trim();
    const country = (input.country || "Indonesia").trim();
    const lat = input.latitude !== undefined && input.latitude !== null ? Number(input.latitude) : null;
    const lng = input.longitude !== undefined && input.longitude !== null ? Number(input.longitude) : null;
    const isPrimary = existingList.length === 0 ? true : Boolean(input.is_primary);
    const isActive = input.is_active !== undefined ? Boolean(input.is_active) : true;

    if (isPrimary) {
      await prisma.$executeRawUnsafe(`UPDATE store_settings SET is_primary = false`);
    }

    const rows = await prisma.$queryRawUnsafe<any[]>(
      `INSERT INTO store_settings (
         store_name, contact_name, contact_phone, street_address, district, city, province, postal_code, country, latitude, longitude, is_primary, is_active, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW())
       RETURNING id, store_name, contact_name, contact_phone, street_address, district, city, province, postal_code, country, latitude, longitude, is_primary, is_active, updated_at`,
      storeName,
      contactName,
      contactPhone,
      streetAddress,
      district,
      city,
      province,
      postalCode,
      country,
      lat,
      lng,
      isPrimary,
      isActive
    );

    return AdminModel.mapStoreAddressRow(rows[0]);
  }

  static async updateStoreAddressById(id: number, input: UpsertStoreAddressInput): Promise<StoreAddressRecord | null> {
    await AdminModel.ensureStoreSettingsTable();
    const existingList = await AdminModel.getAllStoreAddresses();
    const target = existingList.find((b) => b.id === id);
    if (!target) return null;

    const storeName = input.store_name.trim();
    const contactName = input.contact_name.trim();
    const contactPhone = input.contact_phone.trim();
    const streetAddress = input.street_address.trim();
    const district = input.district ? input.district.trim() : null;
    const city = input.city.trim();
    const province = (input.province || "").trim();
    const postalCode = input.postal_code.trim();
    const country = (input.country || "Indonesia").trim();
    const lat = input.latitude !== undefined && input.latitude !== null ? Number(input.latitude) : null;
    const lng = input.longitude !== undefined && input.longitude !== null ? Number(input.longitude) : null;
    const isPrimary = input.is_primary !== undefined ? Boolean(input.is_primary) : target.is_primary;
    const isActive = input.is_active !== undefined ? Boolean(input.is_active) : target.is_active;

    if (isPrimary) {
      await prisma.$executeRawUnsafe(`UPDATE store_settings SET is_primary = false WHERE id <> $1`, id);
    }

    const rows = await prisma.$queryRawUnsafe<any[]>(
      `UPDATE store_settings
       SET store_name = $1,
           contact_name = $2,
           contact_phone = $3,
           street_address = $4,
           district = $5,
           city = $6,
           province = $7,
           postal_code = $8,
           country = $9,
           latitude = $10,
           longitude = $11,
           is_primary = $12,
           is_active = $13,
           updated_at = NOW()
       WHERE id = $14
       RETURNING id, store_name, contact_name, contact_phone, street_address, district, city, province, postal_code, country, latitude, longitude, is_primary, is_active, updated_at`,
      storeName,
      contactName,
      contactPhone,
      streetAddress,
      district,
      city,
      province,
      postalCode,
      country,
      lat,
      lng,
      isPrimary,
      isActive,
      id
    );

    if (!rows || rows.length === 0) return null;
    return AdminModel.mapStoreAddressRow(rows[0]);
  }

  static async upsertStoreAddress(input: UpsertStoreAddressInput): Promise<StoreAddressRecord> {
    const existing = await AdminModel.getStoreAddress();
    if (existing) {
      return (await AdminModel.updateStoreAddressById(existing.id, input))!;
    }
    return await AdminModel.createStoreAddress({ ...input, is_primary: true });
  }

  static async setPrimaryStoreAddress(id: number): Promise<StoreAddressRecord | null> {
    await AdminModel.ensureStoreSettingsTable();
    await prisma.$executeRawUnsafe(`UPDATE store_settings SET is_primary = false`);
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `UPDATE store_settings
       SET is_primary = true, is_active = true, updated_at = NOW()
       WHERE id = $1
       RETURNING id, store_name, contact_name, contact_phone, street_address, district, city, province, postal_code, country, latitude, longitude, is_primary, is_active, updated_at`,
      id
    );
    if (!rows || rows.length === 0) return null;
    return AdminModel.mapStoreAddressRow(rows[0]);
  }

  static async toggleStoreAddressActive(id: number): Promise<StoreAddressRecord | null> {
    await AdminModel.ensureStoreSettingsTable();
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `UPDATE store_settings
       SET is_active = NOT is_active, updated_at = NOW()
       WHERE id = $1
       RETURNING id, store_name, contact_name, contact_phone, street_address, district, city, province, postal_code, country, latitude, longitude, is_primary, is_active, updated_at`,
      id
    );
    if (!rows || rows.length === 0) return null;
    return AdminModel.mapStoreAddressRow(rows[0]);
  }

  static async deleteStoreAddress(id: number): Promise<boolean> {
    await AdminModel.ensureStoreSettingsTable();
    const rows = await prisma.$queryRawUnsafe<{ id: number; is_primary: boolean }[]>(
      `DELETE FROM store_settings WHERE id = $1 RETURNING id, is_primary`,
      id
    );
    if (rows.length === 0) return false;

    if (rows[0].is_primary) {
      await prisma.$executeRawUnsafe(`
        UPDATE store_settings
        SET is_primary = true
        WHERE id = (SELECT id FROM store_settings ORDER BY is_active DESC, id ASC LIMIT 1);
      `);
    }
    return true;
  }

  /**
   * Memilih cabang toko aktif yang jaraknya PALING DEKAT ke alamat customer.
   * Prioritas 1: Haversine GPS distance (km) jika customer & cabang memiliki koordinat.
   * Prioritas 2: Kecocokan kode pos (exact / 3-digit / 2-digit prefix) & nama kota/provinsi.
   * Fallback: Cabang primary atau cabang aktif pertama.
   */
  static async findNearestStoreAddress(params: {
    latitude?: number | null;
    longitude?: number | null;
    postal_code?: string | number | null;
    city?: string | null;
    province?: string | null;
  }): Promise<{
    branch: StoreAddressRecord | null;
    distance_km: number | null;
    selection_reason: "nearest_gps" | "postal_city_match" | "primary_fallback" | "single_branch" | null;
  }> {
    const all = await AdminModel.getAllStoreAddresses();
    const validActive = all.filter(
      (b) => b.is_active && b.street_address.trim() && b.city.trim() && b.postal_code.trim()
    );

    if (validActive.length === 0) {
      return { branch: null, distance_km: null, selection_reason: null };
    }

    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
      const R = 6371;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return Number((R * c).toFixed(2));
    };

    const destLat = params.latitude !== undefined && params.latitude !== null ? Number(params.latitude) : null;
    const destLng = params.longitude !== undefined && params.longitude !== null ? Number(params.longitude) : null;

    if (destLat !== null && destLng !== null && Number.isFinite(destLat) && Number.isFinite(destLng)) {
      const withCoords = validActive.filter(
        (b) =>
          b.latitude !== null &&
          b.longitude !== null &&
          Number.isFinite(Number(b.latitude)) &&
          Number.isFinite(Number(b.longitude))
      );

      if (withCoords.length > 0) {
        let best = withCoords[0];
        let bestDist = haversineKm(destLat, destLng, Number(best.latitude), Number(best.longitude));

        for (let i = 1; i < withCoords.length; i++) {
          const cand = withCoords[i];
          const d = haversineKm(destLat, destLng, Number(cand.latitude), Number(cand.longitude));
          if (d < bestDist) {
            bestDist = d;
            best = cand;
          }
        }

        return {
          branch: best,
          distance_km: bestDist,
          selection_reason: validActive.length === 1 ? "single_branch" : "nearest_gps",
        };
      }
    }

    if (validActive.length === 1) {
      return { branch: validActive[0], distance_km: null, selection_reason: "single_branch" };
    }

    // Jika customer belum punya koordinat GPS, cocokkan kode pos / kota / provinsi
    const destPostal = String(params.postal_code || "").trim();
    const destCity = String(params.city || "").trim().toLowerCase();
    const destProv = String(params.province || "").trim().toLowerCase();

    let bestScore = -1;
    let bestBranch: StoreAddressRecord | null = null;

    for (const b of validActive) {
      let score = 0;
      const bPostal = b.postal_code.trim();
      const bCity = b.city.trim().toLowerCase();
      const bProv = b.province.trim().toLowerCase();

      if (destPostal && bPostal) {
        if (destPostal === bPostal) score += 100;
        else if (destPostal.slice(0, 3) === bPostal.slice(0, 3)) score += 60;
        else if (destPostal.slice(0, 2) === bPostal.slice(0, 2)) score += 35;
        else if (destPostal[0] === bPostal[0]) score += 15;
      }

      if (destCity && bCity && (bCity.includes(destCity) || destCity.includes(bCity))) {
        score += 50;
      }
      if (destProv && bProv && (bProv.includes(destProv) || destProv.includes(bProv))) {
        score += 20;
      }
      if (b.is_primary) {
        score += 1;
      }

      if (score > bestScore) {
        bestScore = score;
        bestBranch = b;
      }
    }

    if (bestBranch && bestScore > 1) {
      return { branch: bestBranch, distance_km: null, selection_reason: "postal_city_match" };
    }

    const fallback = validActive.find((b) => b.is_primary) || validActive[0];
    return { branch: fallback, distance_km: null, selection_reason: "primary_fallback" };
  }
}
