import { IsOptional, IsString } from 'class-validator';
import type { GoogleLoginRequest } from '@shared/contracts/auth.contract';

export class GoogleLoginDto implements GoogleLoginRequest {
  @IsOptional()
  @IsString()
  idToken?: string;

  @IsOptional()
  @IsString()
  accessToken?: string;
}