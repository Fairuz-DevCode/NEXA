import { Type } from 'class-transformer';
import { IsInt, IsString, Min } from 'class-validator';
export class CreatePaymentDto {
  @Type(() => Number) @IsInt() @Min(1) order_id!: number;
  @IsString() payment_type!: string;
}
