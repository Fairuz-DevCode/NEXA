import { UserModel } from "./user.model.js";
import { UserProfileResponse, UpdateProfileDTO } from "./user.types.js";
import { hashPassword, comparePassword } from "../../utils/password.js";
import { AppError } from "../../utils/appError.js";
import { AuthModel } from "../auth/auth.model.js";
import prisma from "../../config/prisma.js";
import { AdminModel } from "../admin/admin.model.js";

export class UserService {
  static async getUserById(userId: number): Promise<UserProfileResponse> {
    const user = await UserModel.getUserById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  }

  static async updateUserProfile(userId: number, payload: UpdateProfileDTO): Promise<UserProfileResponse> {
    const updatedUser = await UserModel.updateProfile(userId, payload);

    if (!updatedUser) {
      throw new AppError("User not found or update failed", 400);
    }

    return updatedUser;
  }

  static async updateUserAvatar(userId: number | string, avatarUrl: string): Promise<UserProfileResponse> {
    const updatedUser = await UserModel.updateAvatar(userId, avatarUrl);
    if (!updatedUser) {
      throw new AppError("User not found", 404);
    }
    return updatedUser;
  }

  static async changeUserPassword(
    userId: number,
    currentPassword: string,
    newPassword?: string
  ): Promise<boolean> {
    const user = await UserModel.getPasswordById(userId);
    if (!user) {
      throw new AppError("password not found", 404);
    }

    const isPasswordMatch = await comparePassword(currentPassword, user.password);
    if (!isPasswordMatch) {
      throw new AppError("password lama salah", 400);
    }

    if (!newPassword) {
      throw new AppError("password baru harus diisi", 400);
    }

    const hashedPassword = await hashPassword(newPassword);
    await UserModel.updatePassword(userId, hashedPassword);
    return true;
  }

  static async getActiveSessions(userId: number) {
    return await UserModel.getActiveSessions(userId);
  }

  static async logoutAllSessions(userId: number): Promise<void> {
    await AuthModel.revokeAllUserTokens(userId);
  }

  static async getUserVouchersAndPoints(userId: number) {
    const [user, completedOrders, usedVoucherOrders] = await Promise.all([
      UserModel.getUserById(userId),
      prisma.orders.findMany({
        where: { user_id: userId, status: { in: ["paid", "shipped", "completed"] } },
        select: { total_amount: true },
      }),
      prisma.orders.findMany({
        where: {
          user_id: userId,
          OR: [
            { voucher_code: { not: null } },
            { shipping_voucher_code: { not: null } },
            { points_used: { gt: 0 } },
          ],
        },
        select: {
          id: true,
          order_number: true,
          voucher_code: true,
          shipping_voucher_code: true,
          discount_amount: true,
          points_used: true,
          points_discount: true,
          created_at: true,
          status: true,
        },
        orderBy: { created_at: "desc" },
      }),
    ]);

    const totalSpent = completedOrders.reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
    let loyaltyPoints = user?.loyalty_points || 0;

    // Auto-sinkronisasi jika kolom loyalty_points di DB masih 0
    if (loyaltyPoints === 0 && completedOrders.length > 0) {
      const usedOrders = await prisma.orders.aggregate({
        where: { user_id: userId, status: { not: "cancel" } },
        _sum: { points_used: true },
      });
      const totalPointsUsed = usedOrders._sum.points_used || 0;
      // Perolehan poin 5% dari total belanja (1 Pts = Rp 100)
      const initialPoints = Math.max(0, Math.floor((totalSpent * 0.05) / 100) - totalPointsUsed);
      if (initialPoints > 0) {
        loyaltyPoints = initialPoints;
        await prisma.users.update({
          where: { id: userId },
          data: { loyalty_points: initialPoints },
        });
      }
    }

    const tier =
      loyaltyPoints >= 2500 ? "Platinum VIP" : loyaltyPoints >= 1000 ? "Gold Street" : "Silver Member";

    const [dbVouchers, usedUserVouchers, userActiveOrdersWithVoucher] = await Promise.all([
      AdminModel.getAllVouchers(),
      prisma.$queryRawUnsafe<any[]>(
        `SELECT voucher_id FROM user_vouchers WHERE user_id = $1 AND is_used = true`,
        userId
      ).catch(() => []),
      prisma.orders.findMany({
        where: {
          user_id: userId,
          status: { not: "cancel" },
          OR: [{ voucher_code: { not: null } }, { shipping_voucher_code: { not: null } }],
        },
        select: { voucher_code: true, shipping_voucher_code: true },
      }),
    ]);

    const usedVoucherIdSet = new Set<number>((usedUserVouchers || []).map((uv: any) => Number(uv.voucher_id)));
    const usedCodeSet = new Set<string>();
    for (const ord of userActiveOrdersWithVoucher) {
      if (ord.voucher_code) usedCodeSet.add(ord.voucher_code.toUpperCase());
      if (ord.shipping_voucher_code) usedCodeSet.add(ord.shipping_voucher_code.toUpperCase());
    }

    const availableVouchers = dbVouchers
      .filter((v) => {
        if (!v.is_active) return false;
        // Voucher khusus/target user: hanya tampil untuk user yang dituju
        if (v.target_user_id && Number(v.target_user_id) !== userId) return false;
        // Jika sudah pernah dipakai oleh akun ini: otomatis hilang dari daftar kupon aktif
        if (usedVoucherIdSet.has(v.id)) return false;
        if (usedCodeSet.has(v.code.toUpperCase())) return false;
        // Jika kuota habis
        if (v.quota !== null && v.quota !== undefined && v.used_count >= v.quota) return false;
        return true;
      })
      .map((v) => ({
        code: v.code,
        title: v.description || v.code,
        description: `${v.discount_type}: ${v.discount_label}`,
        discountType: v.discount_type,
        discountLabel: v.discount_label,
        discountValue: v.discount_value,
        maxDiscount: v.max_discount,
        minPurchase: v.min_purchase,
        quota: v.quota,
        usedCount: v.used_count,
        validUntil: v.valid_until ? v.valid_until.toISOString() : null,
        periodLabel: v.period_label,
        active: v.is_active,
        targetUserId: v.target_user_id || null,
        distributionType: v.distribution_type || "all_users",
      }));

    return {
      loyaltyPoints,
      tier,
      totalSpent,
      availableVouchers,
      usageHistory: usedVoucherOrders,
    };
  }

  static async exportUserData(userId: number) {
    return await UserModel.exportUserData(userId);
  }

  static async deleteUserAccount(userId: number, currentPassword?: string, confirmText?: string): Promise<void> {
    const user = await UserModel.getPasswordById(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.password && user.password.length > 0) {
      if (!currentPassword) {
        throw new AppError("Masukkan password saat ini untuk konfirmasi penghapusan akun", 400);
      }
      const isMatch = await comparePassword(currentPassword, user.password);
      if (!isMatch) {
        throw new AppError("Password salah, penghapusan akun dibatalkan", 400);
      }
    } else if (confirmText !== "HAPUS AKUN") {
      throw new AppError("Ketik 'HAPUS AKUN' untuk konfirmasi penghapusan akun", 400);
    }

    await AuthModel.revokeAllUserTokens(userId);
    await UserModel.softDeleteAndAnonymize(userId);
  }

  static async submitFeedback(userId: number, category: string, rating: number, message: string) {
    if (!message || !message.trim()) {
      throw new AppError("Pesan feedback tidak boleh kosong", 400);
    }
    return await UserModel.createFeedback(userId, category, rating, message);
  }
}
