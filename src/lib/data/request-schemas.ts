import { z } from "zod";

export const requestItemSchema = z.object({
  cardId: z.number().int().positive("Selecciona una carta válida"),
  quantity: z
    .number()
    .int()
    .min(1, "Mínimo 1 unidad")
    .max(500, "Máximo 500 unidades por línea"),
  expectedGrade: z.string().optional(),
  declaredValue: z.number().nonnegative().optional(),
  customNotes: z.string().max(250, "Máximo 250 caracteres").optional(),
});

export type RequestItemInput = z.infer<typeof requestItemSchema>;

export const createRequestSchema = z.object({
  serviceId: z.number().int().positive("Selecciona una modalidad de servicio"),
  addressId: z.number().int().positive("Selecciona una dirección de entrega"),
  shippingType: z.enum(["domestic", "international"], {
    message: "Selecciona el tipo de envío",
  }),
  paymentMethod: z.enum(
    ["mercadopago", "card", "bank_transfer", "paypal", "transfer"],
    { message: "Selecciona un método de pago válido" },
  ),
  items: z
    .array(requestItemSchema)
    .min(1, "Agrega al menos una carta para certificar"),
  couponCode: z.string().optional(),
  reservationId: z.string().optional(),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
