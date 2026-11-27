import { AddressModel } from "./address.model.js";
import { AddressDTO, AddressResponse, UpdateAddressDTO } from "./address.types.js";
import { AppError } from "../../utils/appError.js";

export class AddressServices {
  static async createAddress(userId: number, payload: AddressDTO): Promise<AddressResponse> {
    const existingAddresses = await AddressModel.getAddressesByUserId(userId);
    if (existingAddresses.length >= 10) {
      throw new AppError(
        "Batas maksimum alamat tercapai (maksimal 10 alamat tersimpan per akun). Silakan hapus alamat lama yang tidak digunakan.",
        400
      );
    }

    const shouldBeDefault = payload.is_default || existingAddresses.length === 0;
    const newAddress = await AddressModel.createAddress(userId, {
      ...payload,
      is_default: shouldBeDefault,
    });
    return newAddress;
  }

  static async getUserAddresses(userId: number): Promise<AddressResponse[]> {
    const addresses = await AddressModel.getAddressesByUserId(userId);
    return addresses;
  }

  static async updateAddress(addressId: number | string, userId: number, payload: UpdateAddressDTO): Promise<AddressResponse> {
    const existingAddress = await AddressModel.getAddressByIdAndUserId(addressId, userId);
    if (!existingAddress) {
      throw new AppError("Address not found", 404);
    }

    const updatedAddress = await AddressModel.updateAddress(addressId, userId, payload);
    if (!updatedAddress) {
      throw new AppError("Failed to update address", 400);
    }
    return updatedAddress;
  }

  static async setDefaultAddress(addressId: number | string, userId: number): Promise<AddressResponse> {
    const updated = await AddressModel.setDefaultAddress(addressId, userId);
    if (!updated) {
      throw new AppError("Address not found", 404);
    }
    return updated;
  }

  static async deleteAddress(addressId: number | string, userId: number): Promise<boolean> {
    const existingAddress = await AddressModel.getAddressByIdAndUserId(addressId, userId);
    if (!existingAddress) {
      throw new AppError("Address not found", 404);
    }

    await AddressModel.deleteAddress(addressId, userId);
    return true;
  }
}
