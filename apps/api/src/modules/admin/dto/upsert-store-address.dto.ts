import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import type { UpsertStoreAddressRequest } from '@shared/contracts/admin.contract';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpsertStoreAddressDto implements UpsertStoreAddressRequest {
  @IsString()
  @IsNotEmpty({ message: 'Nama cabang/toko wajib diisi' })
  @Transform(trim)
  store_name: string;

  @IsString()
  @IsNotEmpty({ message: 'Alamat lengkap wajib diisi' })
  @Transform(trim)
  street_address: string;

  @IsString()
  @IsNotEmpty({ message: 'Kota wajib diisi' })
  @Transform(trim)
  city: string;

  @IsString()
  @IsNotEmpty({ message: 'Kode pos wajib diisi' })
  @Transform(trim)
  postal_code: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama kontak PIC wajib diisi' })
  @Transform(trim)
  contact_name: string;

  @IsString()
  @IsNotEmpty({ message: 'Nomor telepon toko wajib diisi' })
  @Transform(trim)
  contact_phone: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_primary?: boolean;
}