import { Transform } from 'class-transformer';
import type { CreateVoucherRequest } from '@shared/contracts/admin.contract';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

const toOptionalInt = ({ value }: { value: unknown }) => {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
};

export class CreateVoucherDto implements CreateVoucherRequest {
  @IsString()
  @IsNotEmpty({ message: 'Kode voucher wajib diisi' })
  @Transform(({ value }) => value?.trim().toUpperCase())
  code: string;

  @IsOptional()
  @IsString()
  desc?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  discount?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_purchase?: number;

  @IsOptional()
  @Transform(toOptionalInt)
  @IsInt()
  @Min(1)
  quota?: number | null;

  @IsOptional()
  @IsString()
  period?: string;

  @IsOptional()
  @IsIn(['all_users', 'manual_user'])
  distribution_type?: 'all_users' | 'manual_user';

  @IsOptional()
  @Transform(toOptionalInt)
  @IsInt()
  @Min(1)
  target_user_id?: number | null = null;
}