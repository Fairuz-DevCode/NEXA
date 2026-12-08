import { Transform } from 'class-transformer';
import type { CreateAddressRequest } from '@shared/contracts/address.contract';
import {
  IsBoolean,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsPostalCode,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const toOptionalNumber = ({ value }: { value: unknown }) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return null;
    const num = Number(trimmed);
    return Number.isNaN(num) ? value : num;
  }
  return value;
};

export class CreateAddressDto implements CreateAddressRequest {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  label!: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  recipient_name?: string | null;

  @Transform(trim)
  @IsString()
  @IsPhoneNumber('ID')
  phone!: string;

  @Transform(trim)
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  street_address!: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  district?: string | null;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city!: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  province?: string | null;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @Transform(trim)
  @IsString()
  @IsPostalCode('ID')
  postal_code!: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  courier_notes?: string | null;

  @IsOptional()
  @IsBoolean()
  is_default?: boolean;

  @Transform(toOptionalNumber)
  @IsOptional()
  @IsLatitude()
  latitude?: number | null;

  @Transform(toOptionalNumber)
  @IsOptional()
  @IsLongitude()
  longitude?: number | null;
}