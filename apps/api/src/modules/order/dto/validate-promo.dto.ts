import { Transform, Type } from 'class-transformer';
import type { ValidatePromoRequest } from '@shared/contracts/order.contract';
import {
  IsBoolean,
  IsNumber,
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

export class ValidatePromoDto implements ValidatePromoRequest {
  @Transform(trimOrNull)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  product_voucher_code?: string | null;

  @Transform(trimOrNull)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  shipping_voucher_code?: string | null;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0)
  shipping_cost?: number;

  @IsOptional()
  @IsBoolean()
  use_points?: boolean;
}