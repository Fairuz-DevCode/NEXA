import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { SubmitFeedbackDto } from '../dto';
import { UserService } from './user.service';

@Injectable()
export class UserLoyaltyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
  ) {}

  async getVouchersAndPoints(userId: number) {
    const [user, completedOrders, usedVoucherOrders] = await Promise.all([
      this.userService.getUserById(userId),
      this.prisma.orders.findMany({
        where: {
          user_id: userId,
          status: { in: ['paid', 'shipped', 'completed'] },
        },
        select: { total_amount: true },
      }),
      this.prisma.orders.findMany({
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
        orderBy: { created_at: 'desc' },
      }),
    ]);

    const totalSpent = completedOrders.reduce(
      (acc, o) => acc + Number(o.total_amount || 0),
      0,
    );
    let loyaltyPoints = user.loyalty_points || 0;

    // Auto-sinkronisasi jika kolom loyalty_points di DB masih 0
    if (loyaltyPoints === 0 && completedOrders.length > 0) {
      const usedOrders = await this.prisma.orders.aggregate({
        where: { user_id: userId, status: { not: 'cancel' } },
        _sum: { points_used: true },
      });
      const totalPointsUsed = usedOrders._sum.points_used || 0;
      const initialPoints = Math.max(
        0,
        Math.floor((totalSpent * 0.05) / 100) - totalPointsUsed,
      );

      if (initialPoints > 0) {
        loyaltyPoints = initialPoints;
        await this.prisma.users.update({
          where: { id: userId },
          data: { loyalty_points: initialPoints },
        });
      }
    }

    const tier =
      loyaltyPoints >= 2500
        ? 'Platinum VIP'
        : loyaltyPoints >= 1000
          ? 'Gold Street'
          : 'Silver Member';

    const [dbVouchers, usedUserVouchers, userActiveOrdersWithVoucher] =
      await Promise.all([
        this.prisma.vouchers.findMany({
          orderBy: { id: 'desc' },
        }),
        this.prisma
          .$queryRawUnsafe<Array<{ voucher_id: number }>>(
            `SELECT voucher_id FROM user_vouchers WHERE user_id = $1 AND is_used = true`,
            userId,
          )
          .catch(() => []),
        this.prisma.orders.findMany({
          where: {
            user_id: userId,
            status: { not: 'cancel' },
            OR: [
              { voucher_code: { not: null } },
              { shipping_voucher_code: { not: null } },
            ],
          },
          select: { voucher_code: true, shipping_voucher_code: true },
        }),
      ]);

    const usedVoucherIdSet = new Set<number>(
      (usedUserVouchers || []).map((uv) => Number(uv.voucher_id)),
    );
    const usedCodeSet = new Set<string>();
    for (const ord of userActiveOrdersWithVoucher) {
      if (ord.voucher_code) usedCodeSet.add(ord.voucher_code.toUpperCase());
      if (ord.shipping_voucher_code) {
        usedCodeSet.add(ord.shipping_voucher_code.toUpperCase());
      }
    }

    const availableVouchers = dbVouchers
      .filter((v) => {
        if (!v.is_active) return false;
        if (v.target_user_id && Number(v.target_user_id) !== userId) return false;
        if (usedVoucherIdSet.has(v.id)) return false;
        if (usedCodeSet.has(v.code.toUpperCase())) return false;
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
        usedCount: 0,
        validUntil: v.valid_until ? v.valid_until.toISOString() : null,
        periodLabel: v.period_label,
        active: v.is_active,
        targetUserId: v.target_user_id || null,
        distributionType: v.distribution_type || 'all_users',
      }));

    return {
      loyaltyPoints,
      tier,
      totalSpent,
      availableVouchers,
      usageHistory: usedVoucherOrders,
    };
  }

  async submitFeedback(userId: number, payload: SubmitFeedbackDto) {
    return (this.prisma as any).feedbacks.create({
      data: {
        user_id: userId,
        category: payload.category || 'Umum',
        rating: payload.rating ?? 5,
        message: payload.message,
      },
    });
  }
}