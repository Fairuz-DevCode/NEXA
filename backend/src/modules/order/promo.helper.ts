import prisma from "../../config/prisma.js";
import { AdminModel } from "../admin/admin.model.js";
import { AppError } from "../../utils/appError.js";

export interface CalculatePromoParams {
  userId: number;
  subtotal: number;
  shippingCost: number;
  productVoucherCode?: string | null;
  shippingVoucherCode?: string | null;
  usePoints?: boolean;
}

export interface PromoBreakdown {
  productVoucher: {
    code: string;
    description: string;
    discountType: string;
    discountAmount: number;
  } | null;
  shippingVoucher: {
    code: string;
    description: string;
    discountType: string;
    discountAmount: number;
  } | null;
  pointsUsed: number;
  pointsDiscount: number;
  totalDiscount: number;
  finalShippingCost: number;
  finalTotalAmount: number;
}

export class PromoHelper {
  static async calculatePromo({
    userId,
    subtotal,
    shippingCost,
    productVoucherCode,
    shippingVoucherCode,
    usePoints = false,
  }: CalculatePromoParams): Promise<PromoBreakdown> {
    const allVouchers = await AdminModel.getAllVouchers();
    const now = new Date();

    let productVoucherObj: PromoBreakdown["productVoucher"] = null;
    let shippingVoucherObj: PromoBreakdown["shippingVoucher"] = null;
    let productDiscount = 0;
    let shippingDiscount = 0;

    // 1. Validasi & Hitung Voucher Produk (Diskon Belanja)
    if (productVoucherCode && productVoucherCode.trim()) {
      const cleanCode = productVoucherCode.trim().toUpperCase();
      const v = allVouchers.find((item) => item.code.toUpperCase() === cleanCode);

      if (!v) {
        throw new AppError(`Voucher '${cleanCode}' tidak ditemukan`, 404);
      }
      if (!v.is_active) {
        throw new AppError(`Voucher '${cleanCode}' sedang tidak aktif`, 400);
      }
      if (v.target_user_id && v.target_user_id !== userId) {
        throw new AppError(`Voucher '${cleanCode}' adalah voucher eksklusif khusus untuk pelanggan terpilih`, 403);
      }

      // Validasi 1x pakai per akun (cek di user_vouchers dan orders aktif)
      const [usedUserVoucher, usedInOrders] = await Promise.all([
        prisma.$queryRawUnsafe<any[]>(
          `SELECT id FROM user_vouchers WHERE user_id = $1 AND voucher_id = $2 AND is_used = true LIMIT 1`,
          userId,
          v.id
        ).catch(() => []),
        prisma.orders.findFirst({
          where: {
            user_id: userId,
            voucher_code: cleanCode,
            status: { not: "cancel" },
          },
          select: { id: true },
        }),
      ]);

      if ((usedUserVoucher && usedUserVoucher.length > 0) || usedInOrders) {
        throw new AppError(`Anda sudah pernah menggunakan voucher '${cleanCode}' ini`, 400);
      }

      if (v.discount_type.toLowerCase().includes("ongkir")) {
        throw new AppError(
          `Voucher '${cleanCode}' adalah voucher gratis ongkir. Masukkan di slot voucher ongkir.`,
          400
        );
      }
      if (v.valid_until && new Date(v.valid_until) < now) {
        throw new AppError(`Voucher '${cleanCode}' telah kedaluwarsa`, 400);
      }
      if (v.quota !== null && v.used_count >= v.quota) {
        throw new AppError(`Kuota voucher '${cleanCode}' telah habis`, 400);
      }
      if (subtotal < v.min_purchase) {
        throw new AppError(
          `Minimal belanja untuk voucher '${cleanCode}' adalah Rp ${v.min_purchase.toLocaleString("id-ID")}`,
          400
        );
      }

      if (v.discount_type.includes("%") || v.discount_type.toLowerCase().includes("persentase")) {
        let disc = Math.round((subtotal * v.discount_value) / 100);
        if (v.max_discount && disc > v.max_discount) {
          disc = v.max_discount;
        }
        productDiscount = Math.min(subtotal, disc);
      } else {
        // Nominal Tetap
        productDiscount = Math.min(subtotal, v.discount_value);
      }

      productVoucherObj = {
        code: v.code,
        description: v.description || v.code,
        discountType: v.discount_type,
        discountAmount: productDiscount,
      };
    }

    // 2. Validasi & Hitung Voucher Ongkir
    if (shippingVoucherCode && shippingVoucherCode.trim()) {
      const cleanCode = shippingVoucherCode.trim().toUpperCase();
      const v = allVouchers.find((item) => item.code.toUpperCase() === cleanCode);

      if (!v) {
        throw new AppError(`Voucher ongkir '${cleanCode}' tidak ditemukan`, 404);
      }
      if (!v.is_active) {
        throw new AppError(`Voucher ongkir '${cleanCode}' sedang tidak aktif`, 400);
      }
      if (v.target_user_id && v.target_user_id !== userId) {
        throw new AppError(`Voucher ongkir '${cleanCode}' adalah voucher eksklusif khusus untuk pelanggan terpilih`, 403);
      }

      // Validasi 1x pakai per akun (cek di user_vouchers dan orders aktif)
      const [usedUserVoucher, usedInOrders] = await Promise.all([
        prisma.$queryRawUnsafe<any[]>(
          `SELECT id FROM user_vouchers WHERE user_id = $1 AND voucher_id = $2 AND is_used = true LIMIT 1`,
          userId,
          v.id
        ).catch(() => []),
        prisma.orders.findFirst({
          where: {
            user_id: userId,
            shipping_voucher_code: cleanCode,
            status: { not: "cancel" },
          },
          select: { id: true },
        }),
      ]);

      if ((usedUserVoucher && usedUserVoucher.length > 0) || usedInOrders) {
        throw new AppError(`Anda sudah pernah menggunakan voucher ongkir '${cleanCode}' ini`, 400);
      }

      if (!v.discount_type.toLowerCase().includes("ongkir")) {
        throw new AppError(
          `Voucher '${cleanCode}' bukan merupakan voucher diskon/gratis ongkir`,
          400
        );
      }
      if (v.valid_until && new Date(v.valid_until) < now) {
        throw new AppError(`Voucher ongkir '${cleanCode}' telah kedaluwarsa`, 400);
      }
      if (v.quota !== null && v.used_count >= v.quota) {
        throw new AppError(`Kuota voucher ongkir '${cleanCode}' telah habis`, 400);
      }
      if (subtotal < v.min_purchase) {
        throw new AppError(
          `Minimal belanja untuk voucher ongkir '${cleanCode}' adalah Rp ${v.min_purchase.toLocaleString("id-ID")}`,
          400
        );
      }

      const maxCoverage = v.discount_value > 0 ? v.discount_value : shippingCost;
      shippingDiscount = Math.min(shippingCost, maxCoverage);

      shippingVoucherObj = {
        code: v.code,
        description: v.description || v.code,
        discountType: v.discount_type,
        discountAmount: shippingDiscount,
      };
    }

    // 3. Validasi & Hitung Tukar Poin Loyalty
    let pointsUsed = 0;
    let pointsDiscount = 0;

    if (usePoints) {
      const user = await prisma.users.findUnique({
        where: { id: userId },
        select: { loyalty_points: true },
      });

      let currentPoints = user?.loyalty_points || 0;

      // Auto-sinkronisasi jika kolom loyalty_points masih 0 tetapi user memiliki riwayat belanja selesai
      if (currentPoints === 0) {
        const [completedOrders, usedOrders] = await Promise.all([
          prisma.orders.findMany({
            where: { user_id: userId, status: { in: ["paid", "shipped", "completed"] } },
            select: { total_amount: true },
          }),
          prisma.orders.aggregate({
            where: { user_id: userId, status: { not: "cancel" } },
            _sum: { points_used: true },
          }),
        ]);

        const totalSpent = completedOrders.reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
        const totalPointsUsed = usedOrders._sum.points_used || 0;
        // Reward perolehan poin 5% dari total belanja (1 Pts = Rp 100, sehingga totalSpent * 0.05 / 100 = totalSpent / 2000)
        const initialPoints = Math.max(0, Math.floor((totalSpent * 0.05) / 100) - totalPointsUsed);

        if (initialPoints > 0) {
          currentPoints = initialPoints;
          await prisma.users.update({
            where: { id: userId },
            data: { loyalty_points: initialPoints },
          });
        }
      }

      if (currentPoints > 0) {
        // 1 Poin = Rp 100 (maksimal menutup sisa subtotal belanja setelah voucher produk)
        const remainingSubtotal = Math.max(0, subtotal - productDiscount);
        const maxPotongan = currentPoints * 100;
        pointsDiscount = Math.min(remainingSubtotal, maxPotongan);
        pointsUsed = Math.ceil(pointsDiscount / 100);
      }
    }

    const totalDiscount = productDiscount + shippingDiscount + pointsDiscount;
    const finalShippingCost = Math.max(0, shippingCost - shippingDiscount);
    const finalTotalAmount = Math.max(0, subtotal - productDiscount - pointsDiscount) + finalShippingCost;

    return {
      productVoucher: productVoucherObj,
      shippingVoucher: shippingVoucherObj,
      pointsUsed,
      pointsDiscount,
      totalDiscount,
      finalShippingCost,
      finalTotalAmount,
    };
  }
}
