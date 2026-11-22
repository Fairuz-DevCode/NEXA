import { z } from "zod";

export const addCartItemSchema = z.object({
  product_id: z
    .number()
    .int("Product ID is required and must be an integer"),
  product_variant_id: z
    .number()
    .int("Product variant ID must be an integer")
    .optional(),
  quantity: z
    .number()
    .int("Quantity must be a positive integer")
    .positive("Quantity must be a positive integer")
    .default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z
    .number()
    .int("Quantity must be a positive integer")
    .positive("Quantity must be a positive integer"),
});
