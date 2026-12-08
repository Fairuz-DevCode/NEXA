import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import type { UpdateCartItemRequest } from '@shared/contracts/cart.contract';

export class UpdateCartItemDto implements UpdateCartItemRequest {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}