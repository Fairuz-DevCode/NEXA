import { Transform } from 'class-transformer';
import type { UpdateProfileRequest } from '@shared/contracts/user.contract';
import {
  IsDateString,
  IsIn,
  IsObject,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateProfileDto implements UpdateProfileRequest {
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @Transform(trim)
  @IsOptional()
  @IsPhoneNumber('ID')
  phone?: string | null;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsOptional()
  @IsIn(['male', 'female', 'other'])
  gender?: string | null;

  @IsOptional()
  @IsDateString()
  birth_date?: string | null;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(20)
  preferred_shoe_size?: string | null;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(20)
  preferred_clothing_size?: string | null;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  preferred_style?: string | null;

  @IsOptional()
  @IsObject()
  notification_prefs?: Record<string, any> | null;
}