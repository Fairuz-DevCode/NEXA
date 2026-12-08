import { IsIn, IsString } from 'class-validator';
import type { UpdateShippingRequest } from '@shared/contracts/shipping.contract';
export class UpdateShippingDto implements UpdateShippingRequest {
  @IsString() courier!: string;
  @IsString() tracking_number!: string;
  @IsString()
  @IsIn([
    'pending',
    'in_transit',
    'shipped',
    'out_for_delivery',
    'delivered',
    'failed',
  ])
  shipping_status!: string;
}
