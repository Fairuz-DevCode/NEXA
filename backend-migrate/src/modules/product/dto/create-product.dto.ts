import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class ProductVariantDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) id?: number;
  @IsString() @MinLength(1) size!: string;
  @Type(() => Number) @IsInt() @Min(0) stock!: number;
}

export class CreateProductDto {
  @Type(() => Number) @IsInt() @Min(1) category_id!: number;
  @IsOptional() @IsString() sku?: string;
  @IsString() @MinLength(1) name!: string;
  @IsOptional() @IsString() slug?: string;
  @IsOptional() @IsString() description?: string;
  @Type(() => Number) @IsInt() @Min(0) price!: number;
  @IsOptional() @IsString() img_url?: string;
  @IsOptional() @IsArray() variants?: ProductVariantDto[];
}
