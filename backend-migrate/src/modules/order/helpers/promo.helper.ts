import { BadRequestException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface CalculatePromoParams {
  userId: number;
  subtotal: number;
  shippingCost: number;
  productVoucherCode?: string | null;
  shippingVoucherCode?: string | null;
  usePoints?: boolean;
}

export interface AppliedVoucher {
  code: string;
  discountAmount: number;
}

export interface PromoBreakdown {
  productVoucher: AppliedVoucher | null;
  shippingVoucher: AppliedVoucher | null;
  pointsUsed: number;
  pointsDiscount: number;
  finalTotalAmount: number;
}

export class PromoHelper {
  static async calculatePromo(
    params: CalculatePromoParams,
  ): Promise<PromoBreakdown> {
    const {
      userId,
      subtotal,
      shippingCost,
      productVoucherCode,
      shippingVoucherCode,
      usePoints,
    } = params;

    let productVoucher: AppliedVoucher | null = null;
    let shippingVoucher: AppliedVoucher | null = null;

    if (productVoucherCode?.trim()) {
      const code = productVoucherCode.trim().toUpperCase();
      const voucher = await prisma.vouchers.findUnique({ where: { code } });
      if (!voucher || !voucher.is_active) {
        throw new BadRequestException(
          `Voucher produk "${code}" tidak valid atau tidak aktif`,
        );
      }
      if (subtotal < Number(voucher.min_purchase)) {
        throw new BadRequestException(
          `Minimal belanja untuk voucher "${code}" adalah Rp ${Number(voucher.min_purchase).toLocaleString('id-ID')}`,
        );
      }
      const rawDiscount = Number(voucher.discount_value);
      const isPercent = voucher.discount_type.toLowerCase().includes('persen') ||
        voucher.discount_type.toLowerCase().includes('percent');
      const discountAmount = isPercent
        ? Math.min(subtotal, Math.round((subtotal * rawDiscount) / 100))
        : Math.min(subtotal, rawDiscount);
      productVoucher = { code, discountAmount };
    }

    if (shippingVoucherCode?.trim()) {
      const code = shippingVoucherCode.trim().toUpperCase();
      const voucher = await prisma.vouchers.findUnique({ where: { code } });
      if (!voucher || !voucher.is_active) {
        throw new BadRequestException(
          `Voucher ongkir "${code}" tidak valid atau tidak aktif`,
        );
      }
      if (subtotal < Number(voucher.min_purchase)) {
        throw new BadRequestException(
          `Minimal belanja untuk voucher "${code}" adalah Rp ${Number(voucher.min_purchase).toLocaleString('id-ID')}`,
        );
      }
      const discountAmount = Math.min(
        shippingCost,
        Number(voucher.discount_value),
      );
      shippingVoucher = { code, discountAmount };
    }

    const afterVouchers = Math.max(
      0,
      subtotal -
        (productVoucher?.discountAmount || 0) +
        Math.max(0, shippingCost - (shippingVoucher?.discountAmount || 0)),
    );

    let pointsUsed = 0;
    let pointsDiscount = 0;
    if (usePoints && afterVouchers > 0) {
      const user = await prisma.users.findUnique({
        where: { id: userId },
        select: { loyalty_points: true },
      });
      const availablePoints = user?.loyalty_points || 0;
      const pointValue = 100; // 1 point = Rp 100
      const maxPointsUsable = Math.floor(afterVouchers / pointValue);
      pointsUsed = Math.min(availablePoints, maxPointsUsable);
      pointsDiscount = pointsUsed * pointValue;
    }

    const finalTotalAmount = Math.max(0, afterVouchers - pointsDiscount);

    return {
      productVoucher,
      shippingVoucher,
      pointsUsed,
      pointsDiscount,
      finalTotalAmount,
    };
  }
}
