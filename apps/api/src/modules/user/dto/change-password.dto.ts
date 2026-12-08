import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import type { ChangePasswordRequest } from '@shared/contracts/user.contract';

export class ChangePasswordDto implements ChangePasswordRequest {
  @IsString()
  @IsNotEmpty({ message: 'password lama harus diisi' })
  currentPassword!: string;

  @IsString()
  @IsNotEmpty({ message: 'password baru harus diisi' })
  @MinLength(8, { message: 'password baru minimal 8 karakter' })
  @MaxLength(100)
  newPassword!: string;
}