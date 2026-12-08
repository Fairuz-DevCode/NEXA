import { IsOptional, IsString } from 'class-validator';
import type { RefreshTokenRequest } from '@shared/contracts/auth.contract';

export class RefreshTokenDto implements RefreshTokenRequest {
  @IsOptional()
  @IsString()
  refreshToken?: string;
}