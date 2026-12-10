import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import type {
  ProductFeedQuery,
  ProductQuery,
  ProductSort,
} from '@shared/contracts/product.contract';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ProductQueryDto implements ProductQuery {
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  filter?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  category?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  gender?: string;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  search?: string;

  @Transform(trim)
  @IsOptional()
  @IsIn(['newest', 'oldest', 'price-asc', 'price-desc'])
  sort?: ProductSort;
}

export class ProductFeedQueryDto implements ProductFeedQuery {
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  cursor?: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  search?: string;
}