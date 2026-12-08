import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import type { DeleteAccountRequest } from '@shared/contracts/user.contract';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class DeleteAccountDto implements DeleteAccountRequest {
  @IsOptional()
  @IsString()
  currentPassword?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  confirmText?: string;
}