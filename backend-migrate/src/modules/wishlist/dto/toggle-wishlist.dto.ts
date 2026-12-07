import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class ToggleWishlistDto {
  @Type(() => Number)
  @IsInt({ message: 'Product ID is required and must be an integer' })
  @Min(1)
  productId!: number;
}