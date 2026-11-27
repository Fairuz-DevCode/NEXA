import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";

export const createAddressSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Label cannot be empty")
    .max(50, "Label is too long"),

  recipient_name: z
    .string()
    .trim()
    .min(2, "Nama penerima minimal 2 karakter")
    .max(100, "Nama penerima maksimal 100 karakter")
    .optional()
    .nullable(),

  phone: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (/^[0-9]{10,15}$/.test(val)) return true;
        const parsed = parsePhoneNumberFromString(val, "ID");
        return parsed ? parsed.isValid() : false;
      },
      { message: "Nomor HP penerima tidak valid (contoh: 081234567890)" }
    ),

  street_address: z
    .string()
    .trim()
    .min(5, "Street address is too short")
    .max(255, "Street address is too long"),

  district: z
    .string()
    .trim()
    .max(100, "Kecamatan maksimal 100 karakter")
    .optional()
    .nullable(),

  city: z
    .string()
    .trim()
    .min(1, "City is required")
    .max(100, "City name is too long"),

  province: z
    .string()
    .trim()
    .max(100, "Provinsi maksimal 100 karakter")
    .optional()
    .nullable(),

  country: z
    .string()
    .trim()
    .min(1, "Country is required")
    .max(100, "Country name is too long")
    .default("Indonesia"),

  postal_code: z
    .string()
    .trim()
    .regex(/^[0-9]{5}$/, "Postal code must be 5 digits"),

  courier_notes: z
    .string()
    .trim()
    .max(255, "Catatan kurir maksimal 255 karakter")
    .optional()
    .nullable(),

  is_default: z.boolean().optional(),

  latitude: z
    .number()
    .min(-90, "Latitude tidak valid")
    .max(90, "Latitude tidak valid")
    .nullable()
    .optional(),

  longitude: z
    .number()
    .min(-180, "Longitude tidak valid")
    .max(180, "Longitude tidak valid")
    .nullable()
    .optional(),
});

export const updateAddressSchema = createAddressSchema.partial();
