import { Transform, Type } from 'class-transformer';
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

export class ProductVariantDto {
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

export class CreateProductDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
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

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsOptional()
  @IsIn(['men', 'women', 'unisex', 'kids'])
  gender?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants?: ProductVariantDto[];
}