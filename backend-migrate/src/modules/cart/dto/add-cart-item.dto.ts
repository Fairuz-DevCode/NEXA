import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class AddCartItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  product_id!: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  product_variant_id?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number = 1;
}