import { IsIn, IsString } from 'class-validator';

export const ORDER_STATUSES = [
  'pending',
  'paid',
  'packing',
  'shipped',
  'completed',
  'cancel',
] as const;

export type OrderStatusType = (typeof ORDER_STATUSES)[number];

export class UpdateOrderStatusDto {
  @IsString()
  @IsIn(ORDER_STATUSES, {
    message: `Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}`,
  })
  status!: OrderStatusType;
}