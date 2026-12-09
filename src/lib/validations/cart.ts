import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().max(100).default(""),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(99),
});

export const cartPayloadSchema = z.object({
  items: z.array(cartItemInputSchema).max(100),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartPayloadInput = z.infer<typeof cartPayloadSchema>;
