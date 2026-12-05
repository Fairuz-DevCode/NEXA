import { IsOptional, IsString } from 'class-validator';

export class DeleteUserAccountDto {
  @IsOptional()
  @IsString()
  currentPassword?: string;
  @IsOptional()
  @IsString()
  confirmText?: string;
}
