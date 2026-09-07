import { z } from "zod";

export const addToCartSchema = z.object({
  cardId: z.number().int().positive("ID de carta inválido"),
  quantity: z
    .number()
    .int()
    .positive("La cantidad debe ser mayor a 0")
    .default(1),
});

export type AddToCartSchemaInput = z.infer<typeof addToCartSchema>;

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "El código debe tener al menos 3 caracteres")
    .max(20, "Código de cupón demasiado largo")
    .toUpperCase(),
});

export type ApplyCouponInput = z.infer<typeof applyCouponSchema>;
