import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateAddressDto, UpdateAddressDto } from './dto';

@Injectable()
export class AddressService {
  constructor(private readonly prisma: PrismaService) {}

  async createAddress(userId: number, payload: CreateAddressDto) {
    const existingAddresses = await this.prisma.addresses.findMany({
      where: { user_id: userId, deleted_at: null },
    });

    if (existingAddresses.length >= 10) {
      throw new BadRequestException(
        'Batas maksimum alamat tercapai (maksimal 10 alamat tersimpan per akun). Silakan hapus alamat lama yang tidak digunakan.',
      );
    }

    const shouldBeDefault =
      Boolean(payload.is_default) || existingAddresses.length === 0;

    return this.prisma.$transaction(async (tx) => {
      if (shouldBeDefault) {
        await tx.addresses.updateMany({
          where: { user_id: userId, deleted_at: null },
          data: { is_default: false },
        });
      }

      return tx.addresses.create({
        data: {
          ...payload,
          user_id: userId,
          country: payload.country || 'Indonesia',
          is_default: shouldBeDefault,
        },
      });
    });
  }

  async getUserAddresses(userId: number) {
    return this.prisma.addresses.findMany({
      where: { user_id: userId, deleted_at: null },
      orderBy: [{ is_default: 'desc' }, { id: 'asc' }],
    });
  }

  async updateAddress(
    addressId: number,
    userId: number,
    payload: UpdateAddressDto,
  ) {
    const existing = await this.prisma.addresses.findFirst({
      where: { id: addressId, user_id: userId, deleted_at: null },
    });

    if (!existing) {
      throw new NotFoundException('Address not found');
    }

    return this.prisma.$transaction(async (tx) => {
      if (payload.is_default) {
        await tx.addresses.updateMany({
          where: { user_id: userId, deleted_at: null },
          data: { is_default: false },
        });
      }

      return tx.addresses.update({
        where: { id: addressId },
        data: payload,
      });
    });
  }

  async setDefaultAddress(addressId: number, userId: number) {
    const existing = await this.prisma.addresses.findFirst({
      where: { id: addressId, user_id: userId, deleted_at: null },
    });

    if (!existing) {
      throw new NotFoundException('Address not found');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.addresses.updateMany({
        where: { user_id: userId, deleted_at: null },
        data: { is_default: false },
      });

      return tx.addresses.update({
        where: { id: addressId },
        data: { is_default: true },
      });
    });
  }

  async deleteAddress(addressId: number, userId: number): Promise<boolean> {
    const existing = await this.prisma.addresses.findFirst({
      where: { id: addressId, user_id: userId, deleted_at: null },
    });

    if (!existing) {
      throw new NotFoundException('Address not found');
    }

    await this.prisma.addresses.update({
      where: { id: addressId },
      data: { deleted_at: new Date(), is_default: false },
    });

    return true;
  }
}