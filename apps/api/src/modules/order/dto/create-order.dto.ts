import { Transform, Type } from 'class-transformer';
import type { CreateOrderRequest } from '@shared/contracts/order.contract';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trimOrNull = ({ value }: { value: unknown }) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  }
  return value;
};

export class CreateOrderDto implements CreateOrderRequest {
  @Type(() => Number)
  @IsInt({ message: 'Address ID is required and must be an integer' })
  @Min(0)
  address_id!: number;

  @Type(() => Number)
  @IsInt({ message: 'Shipping cost is required and must be a non-negative integer' })
  @Min(0, { message: 'Shipping cost is required and must be a non-negative integer' })
  shipping_cost!: number;

  @Transform(trimOrNull)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  voucher_code?: string | null;

  @Transform(trimOrNull)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  shipping_voucher_code?: string | null;

  @IsOptional()
  @IsBoolean()
  use_points?: boolean;
}