import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/dal";
import {
  getUser,
  createRequest,
  findRequestIdByIdempotencyKey,
  nextIds,
} from "@/lib/data/store";
import { addressesFor, primaryAddressFor } from "@/lib/data/store";
import { services, addresses as seedAddresses } from "@/lib/data/mocks";
import {
  calculateTotals,
  deliveryEstimate,
  generateTrackingNumber,
  todayLocal,
} from "@/lib/data/calculations";
import type { GradingRequest, Payment } from "@/lib/data/types";

const RESTRICTED = { error: "Acceso restringido" };

const itemSchema = z.object({
  cardId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(500),
});

const schema = z.object({
  userId: z.number().int().positive(),
  serviceId: z.number().int().positive(),
  addressId: z.number().int().positive().optional(),
  shippingType: z.enum(["domestic", "international"]),
  items: z.array(itemSchema).min(1, "Debe haber al menos una carta"),
});

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json(RESTRICTED, { status: 403 });

  const idempotencyKey = request.headers.get("idempotency-key") ?? undefined;
  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 },
    );
  }

  const client = await getUser(parsed.data.userId);
  if (!client || client.role !== "collector") {
    return NextResponse.json(
      { error: "El pedido debe asignarse a un cliente registrado" },
      { status: 400 },
    );
  }

  const service = services.find(
    (s) => s.id === parsed.data.serviceId && s.isActive,
  );
  if (!service)
    return NextResponse.json({ error: "Servicio no válido" }, { status: 400 });

  let addressId = parsed.data.addressId;
  if (!addressId) {
    const primary = await primaryAddressFor(client.id);
    addressId = primary?.id;
  }
  const myAddresses = [
    ...seedAddresses.filter((d) => d.userId === client.id),
    ...(await addressesFor(client.id)),
  ];
  if (!addressId || !myAddresses.some((d) => d.id === addressId)) {
    return NextResponse.json(
      { error: "El cliente no tiene una dirección válida" },
      { status: 400 },
    );
  }

  if (idempotencyKey) {
    const existing = await findRequestIdByIdempotencyKey(
      client.id,
      idempotencyKey,
    );
    if (existing)
      return NextResponse.json({ request: existing }, { status: 200 });
  }

  const { request: seq } = await nextIds();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const requestItems = parsed.data.items.map((i) => ({
    id: crypto.randomUUID(),
    requestId: id,
    cardId: i.cardId,
    quantity: i.quantity,
    expectedGrade: "10",
  }));
  const totals = calculateTotals(
    requestItems,
    service.pricePerCard,
    parsed.data.shippingType,
  );

  const order: GradingRequest = {
    id,
    userId: client.id,
    addressId,
    trackingNumber: generateTrackingNumber(seq),
    serviceId: service.id,
    status: "paid",
    idempotencyKey,
    createdAt: now,
    estimatedDate: deliveryEstimate(service.estimatedDays),
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    insuranceCost: totals.insuranceCost,
    total: totals.total,
    paymentMethod: "transfer",
    cardEntries: requestItems.map((item, idx) => ({
      id: String(idx + 1),
      game: `Orden admin ${admin.email}`,
      quantity: item.quantity,
    })),
    items: requestItems,
  };

  const payment: Payment = {
    id: crypto.randomUUID(),
    requestId: id,
    method: "transfer",
    amount: totals.total,
    status: "captured",
    date: todayLocal(),
  };

  await createRequest(order, payment);
  return NextResponse.json({ request: order }, { status: 201 });
}
