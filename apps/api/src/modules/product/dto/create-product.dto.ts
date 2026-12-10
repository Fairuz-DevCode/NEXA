import { Transform, Type } from 'class-transformer';
import type {
  CreateProductRequest,
  ProductVariantInput,
} from '@shared/contracts/product.contract';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const toSlug = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    : value;

export class ProductVariantDto implements ProductVariantInput {
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  size!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock!: number;
}

export class CreateProductDto implements CreateProductRequest {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  category_id!: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  sku?: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @Transform(toSlug)
  @IsOptional()
  @IsString()
  @MaxLength(220)
  slug?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  description?: string | null;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price!: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  img_url?: string;

  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const normalized = value.trim().toLowerCase();
    if (normalized === 'man') return 'men';
    if (normalized === 'woman') return 'women';
    if (normalized === 'children') return 'kids';
    return normalized;
  })
  @IsOptional()
  @IsIn(['men', 'women', 'unisex', 'kids'])
  gender?: string;

  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants?: ProductVariantDto[];
}