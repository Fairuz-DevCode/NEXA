import prisma from "../../config/prisma.js";
import { AddressDTO, AddressResponse, UpdateAddressDTO } from "./address.types.js";

export class AddressModel {
  static async createAddress(
    userId: number,
    data: AddressDTO
  ): Promise<AddressResponse> {
    return await prisma.$transaction(async (tx) => {
      if (data.is_default) {
        await tx.addresses.updateMany({
          where: { user_id: userId, deleted_at: null },
          data: { is_default: false },
        });
      }

      return await tx.addresses.create({
        data: {
          user_id: userId,
          label: data.label,
          recipient_name: data.recipient_name ?? null,
          phone: data.phone,
          street_address: data.street_address,
          district: data.district ?? null,
          city: data.city,
          province: data.province ?? null,
          postal_code: data.postal_code,
          country: data.country || "Indonesia",
          courier_notes: data.courier_notes ?? null,
          is_default: Boolean(data.is_default),
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
        },
      });
    });
  }

  static async getAddressesByUserId(userId: number): Promise<AddressResponse[]> {
    return await prisma.addresses.findMany({
      where: { user_id: userId, deleted_at: null },
      orderBy: [{ is_default: "desc" }, { id: "asc" }],
    });
  }

  static async getAddressByIdAndUserId(addressId: number | string, userId: number): Promise<AddressResponse | null> {
    return await prisma.addresses.findFirst({
      where: {
        id: Number(addressId),
        user_id: userId,
        deleted_at: null,
      },
    });
  }

  static async updateAddress(
    addressId: number | string,
    userId: number,
    data: UpdateAddressDTO
  ): Promise<AddressResponse | null> {
    const existing = await prisma.addresses.findFirst({
      where: { id: Number(addressId), user_id: userId, deleted_at: null },
    });
    if (!existing) return null;

    return await prisma.$transaction(async (tx) => {
      if (data.is_default) {
        await tx.addresses.updateMany({
          where: { user_id: userId, deleted_at: null },
          data: { is_default: false },
        });
      }

      return await tx.addresses.update({
        where: { id: Number(addressId) },
        data: {
          ...(data.label !== undefined && { label: data.label }),
          ...(data.recipient_name !== undefined && { recipient_name: data.recipient_name }),
          ...(data.phone !== undefined && { phone: data.phone }),
          ...(data.street_address !== undefined && { street_address: data.street_address }),
          ...(data.district !== undefined && { district: data.district }),
          ...(data.city !== undefined && { city: data.city }),
          ...(data.province !== undefined && { province: data.province }),
          ...(data.postal_code !== undefined && { postal_code: data.postal_code }),
          ...(data.country !== undefined && { country: data.country }),
          ...(data.courier_notes !== undefined && { courier_notes: data.courier_notes }),
          ...(data.is_default !== undefined && { is_default: data.is_default }),
          ...(data.latitude !== undefined && { latitude: data.latitude }),
          ...(data.longitude !== undefined && { longitude: data.longitude }),
        },
      });
    });
  }

  static async setDefaultAddress(addressId: number | string, userId: number): Promise<AddressResponse | null> {
    const existing = await prisma.addresses.findFirst({
      where: { id: Number(addressId), user_id: userId, deleted_at: null },
    });
    if (!existing) return null;

    return await prisma.$transaction(async (tx) => {
      await tx.addresses.updateMany({
        where: { user_id: userId, deleted_at: null },
        data: { is_default: false },
      });

      return await tx.addresses.update({
        where: { id: Number(addressId) },
        data: { is_default: true },
      });
    });
  }

  static async deleteAddress(addressId: number | string, userId: number): Promise<any> {
    const existing = await prisma.addresses.findFirst({
      where: { id: Number(addressId), user_id: userId, deleted_at: null },
    });
    if (!existing) return null;

    // Soft delete: tandai deleted_at agar hilang dari UI pembeli namun riwayat order tetap utuh
    return await prisma.addresses.update({
      where: { id: Number(addressId) },
      data: { deleted_at: new Date(), is_default: false },
    });
  }
}
