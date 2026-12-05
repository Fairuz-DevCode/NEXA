import { IsIn, IsString } from 'class-validator';
export class UpdateShippingDto {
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
