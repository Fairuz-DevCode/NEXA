import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { nameSchema, passwordSchema } from "../auth/auth.validation.js";

export const normalizeIndonesianPhone = (val: string): string => {
  const trimmed = val.trim();
  const parsed = parsePhoneNumberFromString(trimmed, "ID");
  if (parsed && parsed.isValid()) {
    return parsed.number; // Consistent E.164 format e.g. +6281234567890
  }
  return trimmed;
};

const phoneSchema = z.string().refine(
  (val) => {
    const phoneNumber = parsePhoneNumberFromString(val, "ID");
    return phoneNumber ? phoneNumber.isValid() : false;
  },
  {
    message: "Nomor telepon tidak valid untuk wilayah Indonesia (contoh: 081234567890 atau +6281234567890)",
  }
);

const notificationPrefsSchema = z.object({
  orderEmail: z.boolean(),
  orderWhatsapp: z.boolean(),
  promoEmail: z.boolean(),
  promoWhatsapp: z.boolean(),
});

export const updateUserPofile = z.object({
  name: nameSchema.optional(),
  phone: phoneSchema.optional(),
  gender: z.enum(["male", "female"]).optional(),
  birth_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal lahir harus YYYY-MM-DD")
    .optional(),
  preferred_shoe_size: z.string().max(20).nullable().optional(),
  preferred_clothing_size: z.string().max(20).nullable().optional(),
  preferred_style: z.string().max(50).nullable().optional(),
  notification_prefs: notificationPrefsSchema.optional(),
});

export const changePassword = z.object({
  currentPassword: z.string().min(1, "Password lama wajib diisi "),
  newPassword: passwordSchema.optional(),
});

export const validateUpdateUser = (data: any) => {
  const result = updateUserPofile.safeParse(data);
  if (!result.success) {
    return result.error.flatten().fieldErrors;
  }
  return null;
};

export const validateChangePassword = (data: any) => {
  const result = changePassword.safeParse(data);
  if (!result.success) {
    return result.error.flatten().fieldErrors;
  }
  return null;
};
