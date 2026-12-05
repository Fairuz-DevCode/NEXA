import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateAddressDto) {
    const addresses = await this.activeAddresses(userId);
    if (addresses.length >= 10)
      throw new BadRequestException(
        'Batas maksimum alamat tercapai (maksimal 10 alamat tersimpan per akun). Silakan hapus alamat lama yang tidak digunakan.',
      );
    await this.rejectDuplicate(userId, dto.street_address, dto.postal_code);
    const isDefault = dto.is_default === true || addresses.length === 0;
    return this.prisma.$transaction(async (tx) => {
      if (isDefault)
        await tx.addresses.updateMany({
          where: { user_id: userId, deleted_at: null },
          data: { is_default: false },
        });
      return tx.addresses.create({
        data: {
          ...dto,
          user_id: userId,
          country: dto.country || 'Indonesia',
          is_default: isDefault,
        },
      });
    });
  }

  getAll(userId: number) {
    return this.prisma.addresses.findMany({
      where: { user_id: userId, deleted_at: null },
      orderBy: [{ is_default: 'desc' }, { id: 'asc' }],
    });
  }

  async update(id: number, userId: number, dto: UpdateAddressDto) {
    const existing = await this.findOwned(id, userId);
    if (!existing) throw new NotFoundException('Alamat tidak ditemukan');
    if (dto.street_address || dto.postal_code)
      await this.rejectDuplicate(
        userId,
        dto.street_address ?? existing.street_address,
        dto.postal_code ?? existing.postal_code,
        id,
      );
    return this.prisma.$transaction(async (tx) => {
      if (dto.is_default === true)
        await tx.addresses.updateMany({
          where: { user_id: userId, deleted_at: null },
          data: { is_default: false },
        });
      return tx.addresses.update({
        where: { id },
        data: dto as Prisma.addressesUpdateInput,
      });
    });
  }

  async setDefault(id: number, userId: number) {
    if (!(await this.findOwned(id, userId)))
      throw new NotFoundException('Alamat tidak ditemukan');
    return this.prisma.$transaction(async (tx) => {
      await tx.addresses.updateMany({
        where: { user_id: userId, deleted_at: null },
        data: { is_default: false },
      });
      return tx.addresses.update({ where: { id }, data: { is_default: true } });
    });
  }

  async remove(id: number, userId: number) {
    if (!(await this.findOwned(id, userId)))
      throw new NotFoundException('Alamat tidak ditemukan');
    await this.prisma.addresses.update({
      where: { id },
      data: { deleted_at: new Date(), is_default: false },
    });
  }

  private activeAddresses(userId: number) {
    return this.prisma.addresses.findMany({
      where: { user_id: userId, deleted_at: null },
    });
  }
  private findOwned(id: number, userId: number) {
    return this.prisma.addresses.findFirst({
      where: { id, user_id: userId, deleted_at: null },
    });
  }

  private async rejectDuplicate(
    userId: number,
    street: string,
    postal: string,
    ignoredId?: number,
  ) {
    const records = await this.activeAddresses(userId);
    const clean = (value: string) =>
      value
        .toLowerCase()
        .replace(/[.,\/#$%\^&\*;:{}=\-_`~()]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const numbers = (value: string) => clean(value).match(/\d+/g) ?? [];
    const target = clean(street);
    for (const record of records) {
      if (
        record.id === ignoredId ||
        String(record.postal_code).trim() !== String(postal).trim()
      )
        continue;
      const current = clean(record.street_address);
      if (
        current === target ||
        (JSON.stringify(numbers(current)) === JSON.stringify(numbers(target)) &&
          this.similarity(current, target) > 0.9)
      ) {
        throw new BadRequestException(
          'Alamat ini sudah ada atau terlalu mirip dengan alamat lain pada kode pos yang sama',
        );
      }
    }
  }

  private similarity(a: string, b: string) {
    const bigrams = (value: string) => {
      const normalized = ` ${value} `;
      return Array.from(
        { length: Math.max(0, normalized.length - 1) },
        (_, index) => normalized.slice(index, index + 2),
      );
    };
    const first = bigrams(a);
    const second = bigrams(b);
    const remaining = [...second];
    let matches = 0;
    for (const pair of first) {
      const index = remaining.indexOf(pair);
      if (index < 0) continue;
      matches += 1;
      remaining.splice(index, 1);
    }
    return (2 * matches) / (first.length + second.length || 1);
  }
}
