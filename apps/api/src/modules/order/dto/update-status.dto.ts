import { IsIn, IsString } from 'class-validator';
import type { OrderStatus, UpdateOrderStatusRequest } from '@shared/contracts/order.contract';

export const ORDER_STATUSES = [
  'pending',
  'paid',
  'packing',
  'shipped',
  'completed',
  'cancel',
] as const;

export type OrderStatusType = OrderStatus;

export class UpdateOrderStatusDto implements UpdateOrderStatusRequest {
  @IsString()
  @IsIn(ORDER_STATUSES, {
    message: `Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}`,
  })
  status!: OrderStatusType;
}