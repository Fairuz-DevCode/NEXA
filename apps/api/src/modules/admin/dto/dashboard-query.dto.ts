import { IsIn, IsOptional, IsString } from 'class-validator';
import type {
  CategoryRange,
  DashboardQuery,
  SalesRange,
  TopProductsRange,
} from '@shared/contracts/admin.contract';

export type { SalesRange, CategoryRange, TopProductsRange };

export class DashboardQueryDto implements DashboardQuery {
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