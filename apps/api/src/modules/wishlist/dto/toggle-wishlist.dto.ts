import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import type { ToggleWishlistRequest } from '@shared/contracts/wishlist.contract';

export class ToggleWishlistDto implements ToggleWishlistRequest {
  @Type(() => Number)
  @IsInt({ message: 'Product ID is required and must be an integer' })
  @Min(0)
  productId!: number;
}