import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class TwoFactorTokenDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  token!: string;
}

export class TwoFactorLoginDto {
  @IsString()
  @IsNotEmpty()
  tempToken!: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  token!: string;
}

export class EmailOtpRequestDto {
  @IsString()
  @IsNotEmpty()
  tempToken!: string;
}

export class EmailOtpVerifyDto {
  @IsString()
  @IsNotEmpty()
  tempToken!: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  code!: string;
}