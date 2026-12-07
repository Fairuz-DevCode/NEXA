import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'password lama harus diisi' })
  currentPassword!: string;

  @IsString()
  @IsNotEmpty({ message: 'password baru harus diisi' })
  @MinLength(8, { message: 'password baru minimal 8 karakter' })
  @MaxLength(100)
  newPassword!: string;
}