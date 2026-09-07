import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/dal";
import {
  calculateTotals,
  deliveryEstimate,
  generateTrackingNumber,
  todayLocal,
} from "@/lib/data/calculations";
import {
  createRequest,
  deductGradedCasesImmediately,
  getDynamicServices,
  nextIds,
} from "@/lib/data/store";
import type { Payment, GradingRequest, ClientInfo } from "@/lib/data/types";
import { games, cards, sets } from "@/lib/data/catalog";
import { SITE_URL } from "@/lib/data/site-config";

const assistedRequestSchema = z.object({
  clientInfo: z.object({
    name: z
      .string()
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres"),
    phone: z.string().trim().min(6, "El teléfono debe ser válido"),
    instagram: z.string().trim().optional(),
    address: z.string().trim().min(5, "La dirección debe ser completa"),
    channel: z.enum(["whatsapp", "instagram", "counter", "other"]),
    email: z
      .string()
      .trim()
      .email("El email debe ser válido")
      .optional()
      .or(z.literal("")),
    notes: z.string().trim().optional(),
  }),
  serviceId: z.number().int().positive(),
  shippingType: z.enum(["standard", "express", "pickup"]).default("standard"),
  items: z
    .array(
      z.object({
        cardId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(100),
        expectedGrade: z.string().optional().default("10"),
      }),
    )
    .min(1, "Debe incluir al menos una carta"),
});

export async function POST(request: Request) {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const payload = await request.json().catch(() => null);
  const result = assistedRequestSchema.safeParse(payload);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 },
    );
  }

  const { clientInfo, serviceId, shippingType, items } = result.data;
  const services = await getDynamicServices();
  const service = services.find((s) => s.id === serviceId && s.isActive);
  if (!service) {
    return NextResponse.json({ error: "Servicio no válido" }, { status: 400 });
  }

  const { request: seq } = await nextIds();
  const id = crypto.randomUUID();
  const today = todayLocal();
  const now = new Date().toISOString();
  const trackingNumber = generateTrackingNumber(seq);

  const cardEntries = items.map((i, idx) => {
    const card = cards.find((c) => c.id === i.cardId);
    const set = sets.find((s) => s.id === card?.setId);
    const game = games.find((g) => g.id === set?.gameId);
    return {
      id: String(idx + 1),
      game: game?.name ?? "TCG",
      quantity: i.quantity,
    };
  });

  const requestItems = items.map((i) => ({
    id: crypto.randomUUID(),
    requestId: id,
    ...i,
    expectedGrade: i.expectedGrade || "10",
  }));

  const totalCards = requestItems.reduce((acc, i) => acc + i.quantity, 0);
  const deduction = await deductGradedCasesImmediately(totalCards);
  if (!deduction.ok) {
    return NextResponse.json(
      {
        error:
          deduction.error ?? "Capacidad operativa completa para esta fecha",
      },
      { status: 409 },
    );
  }

  const totals = calculateTotals(
    requestItems,
    service.pricePerCard,
    shippingType,
  );

  const normalizedClientInfo: ClientInfo = {
    name: clientInfo.name,
    phone: clientInfo.phone,
    instagram: clientInfo.instagram || undefined,
    address: clientInfo.address,
    channel: clientInfo.channel,
    email: clientInfo.email || undefined,
    notes: clientInfo.notes || undefined,
  };

  const newRequest: GradingRequest = {
    id,
    userId: adminSession.uid,
    addressId: 0,
    trackingNumber,
    serviceId,
    status: "paid",
    createdAt: now,
    estimatedDate: deliveryEstimate(service.estimatedDays),
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    insuranceCost: 0,
    total: totals.total,
    paymentMethod: "transfer",
    receiptUrl: `assisted:${clientInfo.channel}`,
    cardEntries,
    items: requestItems,
    clientInfo: normalizedClientInfo,
  };

  const payment: Payment = {
    id: crypto.randomUUID(),
    requestId: id,
    method: `assisted_${clientInfo.channel}`,
    amount: totals.total,
    status: "completed",
    date: today,
  };

  await createRequest(newRequest, payment);

  const orderNumberFormatted = `#${100000 + seq}`;
  const whatsappShareMessage = `¡Hola ${clientInfo.name}! Tu pedido ${orderNumberFormatted} en Royal Mint Certification fue registrado con éxito.

Código de Seguimiento: ${trackingNumber}
Servicio: ${service.name}
Total abonado: $${totals.total.toLocaleString("es-AR")}
Estado: Pago Confirmado y en Preparación

Podés verificar el estado oficial ingresando a:
${SITE_URL}/verify?tracking=${trackingNumber}`;

  return NextResponse.json(
    {
      request: newRequest,
      trackingNumber,
      orderNumber: orderNumberFormatted,
      whatsappShareMessage,
    },
    { status: 201 },
  );
}
