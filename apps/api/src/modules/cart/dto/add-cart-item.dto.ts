import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import type { AddCartItemRequest } from '@shared/contracts/cart.contract';

export class AddCartItemDto implements AddCartItemRequest {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  product_id!: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  product_variant_id?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number = 1;
}