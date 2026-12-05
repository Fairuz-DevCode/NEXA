import { IsIn, IsString } from 'class-validator';
export class UpdateOrderStatusDto {
  @IsString()
  @IsIn(['pending', 'paid', 'packing', 'shipped', 'completed', 'cancel'])
  status!: string;
}
