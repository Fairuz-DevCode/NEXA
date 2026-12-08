import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';
import type {
  EmailOtpRequest,
  EmailOtpVerifyRequest,
  TwoFactorLoginRequest,
  TwoFactorTokenRequest,
} from '@shared/contracts/auth.contract';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class TwoFactorTokenDto implements TwoFactorTokenRequest {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  token!: string;
}

export class TwoFactorLoginDto implements TwoFactorLoginRequest {
  @IsString()
  @IsNotEmpty()
  tempToken!: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  token!: string;
}

export class EmailOtpRequestDto implements EmailOtpRequest {
  @IsString()
  @IsNotEmpty()
  tempToken!: string;
}

export class EmailOtpVerifyDto implements EmailOtpVerifyRequest {
  @IsString()
  @IsNotEmpty()
  tempToken!: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  code!: string;
}