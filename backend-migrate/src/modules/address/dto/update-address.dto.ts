import { Transform, Type } from 'class-transformer';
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

export class UpdateAddressDto {
  @Transform(trim)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  label?: string;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  recipient_name?: string | null;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @IsPhoneNumber('ID')
  phone?: string;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  street_address?: string;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  district?: string | null;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city?: string;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  province?: string | null;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  country?: string;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @IsPostalCode('ID')
  postal_code?: string;
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  courier_notes?: string | null;
  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
  @Type(() => Number)
  @IsOptional()
  @IsLatitude()
  latitude?: number | null;
  @Type(() => Number)
  @IsOptional()
  @IsLongitude()
  longitude?: number | null;
}
