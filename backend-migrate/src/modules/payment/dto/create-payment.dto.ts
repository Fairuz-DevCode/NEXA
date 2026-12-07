import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

const trimLower = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class CreatePaymentDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  order_id!: number;

  @Transform(trimLower)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  payment_type!: string;
}