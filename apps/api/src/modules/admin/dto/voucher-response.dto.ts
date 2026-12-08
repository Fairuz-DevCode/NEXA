import { Exclude, Expose, Transform } from 'class-transformer';
import type { VoucherResponse } from '@shared/contracts/admin.contract';

@Exclude()
export class VoucherResponseDto implements VoucherResponse {
  @Expose()
  id: number;

  @Expose()
  code: string;

  @Expose({ name: 'description' })
  desc: string | null;

  @Expose({ name: 'discount_type' })
  type: string;

  @Expose({ name: 'discount_label' })
  discount: string;

  @Expose({ name: 'discount_value' })
  discountValue: number;

  @Expose({ name: 'min_purchase' })
  minPurchase: number;

  @Expose()
  quota: number | null;

  @Expose({ name: 'used_count' })
  usedCount: number;

  @Expose()
  @Transform(({ obj }) => {
    const hasQuota = obj.quota !== null && obj.quota > 0;
    if (!hasQuota) return `${obj.used_count} / Tak Terbatas`;
    const isFull = obj.used_count >= obj.quota;
    return `${obj.used_count} / ${obj.quota}${isFull ? ' (Full)' : ''}`;
  })
  used: string;

  @Expose()
  @Transform(({ obj }) => {
    const hasQuota = obj.quota !== null && obj.quota > 0;
    return hasQuota
      ? Math.min(100, Math.round((obj.used_count / obj.quota) * 100))
      : Math.min(100, obj.used_count > 0 ? 45 : 0);
  })
  progress: number;

  @Expose({ name: 'period_label' })
  period: string;

  @Expose({ name: 'is_active' })
  active: boolean;

  @Expose({ name: 'distribution_type' })
  @Transform(({ value }) => value || 'all_users')
  distributionType: string;

  @Expose({ name: 'target_user_id' })
  @Transform(({ value }) => value || null)
  targetUserId: number | null;

  @Expose({ name: 'created_at' })
  createdAt: Date;
}