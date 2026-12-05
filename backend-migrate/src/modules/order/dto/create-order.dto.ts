import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';
export class CreateOrderDto {
  @Type(() => Number) @IsInt() @Min(1) address_id!: number;
  @Type(() => Number) @IsInt() @Min(0) shipping_cost!: number;
  @IsOptional() @IsString() voucher_code?: string;
  @IsOptional() @IsString() shipping_voucher_code?: string;
  @IsOptional() @IsBoolean() use_points?: boolean;
}
