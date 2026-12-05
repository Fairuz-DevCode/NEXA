import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsObject,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateUserProfileDto {
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;
  @Transform(trim)
  @IsOptional()
  @IsPhoneNumber('ID')
  phone?: string;
  @IsOptional()
  @IsEnum(['male', 'female'])
  gender?: 'male' | 'female';
  @IsOptional()
  @IsDateString()
  birth_date?: string;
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
  @MaxLength(50)
  preferred_style?: string | null;
  @IsOptional()
  @IsObject()
  notification_prefs?: {
    orderEmail: boolean;
    orderWhatsapp: boolean;
    promoEmail: boolean;
    promoWhatsapp: boolean;
  };
}
