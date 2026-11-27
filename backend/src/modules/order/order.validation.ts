import { z } from "zod";

export const createOrderSchema = z.object({
  address_id: z
    .number()
    .int("Address ID is required and must be an integer"),
  shipping_cost: z
    .number()
    .int("Shipping cost is required and must be a non-negative integer")
    .nonnegative("Shipping cost is required and must be a non-negative integer"),
  voucher_code: z.string().trim().max(50).optional().nullable(),
  shipping_voucher_code: z.string().trim().max(50).optional().nullable(),
  use_points: z.boolean().optional(),
});

export const validatePromoSchema = z.object({
  product_voucher_code: z.string().trim().max(50).optional().nullable(),
  shipping_voucher_code: z.string().trim().max(50).optional().nullable(),
  shipping_cost: z.coerce.number().nonnegative().optional(),
  use_points: z.boolean().optional(),
});
