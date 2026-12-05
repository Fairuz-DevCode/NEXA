import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
export class ValidatePromoDto {
  @IsOptional() @IsString() product_voucher_code?: string;
  @IsOptional() @IsString() shipping_voucher_code?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) shipping_cost?: number;
  @IsOptional() @IsBoolean() use_points?: boolean;
}
