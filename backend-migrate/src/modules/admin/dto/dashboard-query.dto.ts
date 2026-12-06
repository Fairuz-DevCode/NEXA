import { IsIn, IsOptional, IsString } from 'class-validator';

export type SalesRange = 'weekly' | 'monthly' | 'yearly';
export type CategoryRange = 'weekly' | 'monthly' | 'all';
export type TopProductsRange = 'weekly' | 'monthly' | 'quarterly' | 'all';

export class DashboardQueryDto {
  @IsOptional()
  @IsIn(['weekly', 'monthly', 'yearly'])
  salesRange?: SalesRange = 'weekly';

  @IsOptional()
  @IsIn(['weekly', 'monthly', 'all'])
  categoryRange?: CategoryRange = 'monthly';

  @IsOptional()
  @IsIn(['weekly', 'monthly', 'quarterly', 'all'])
  topRange?: TopProductsRange = 'weekly';

  @IsOptional()
  @IsString()
  orderStatus?: string;

  @IsOptional()
  @IsString()
  search?: string;
}