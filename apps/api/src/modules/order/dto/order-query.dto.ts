import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import type { AdminOrderQuery, UserOrderQuery } from '@shared/contracts/order.contract';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UserOrderQueryDto implements UserOrderQuery {
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  status?: string;
}

export class AdminOrderQueryDto extends UserOrderQueryDto implements AdminOrderQuery {
  @Transform(trim)
  @IsOptional()
  @IsString()
  search?: string;
}