import { NextResponse } from "next/server";
import { createRequestSchema } from "@/lib/data/request-schemas";
import { getSession } from "@/lib/auth/dal";
import { services, addresses } from "@/lib/data/mocks";
import {
  calculateTotals,
  deliveryEstimate,
  generateTrackingNumber,
  todayLocal,
} from "@/lib/data/calculations";
import {
  addressesFor,
  createRequest,
  findRequestIdByIdempotencyKey,
  getAvailableGradedCaseStock,
  getDiscountCodes,
  hasActivePendingTransfer,
  nextIds,
  recordDiscountUsage,
} from "@/lib/data/store";
import { evaluateDiscount } from "@/lib/data/discounts";
import { calculateBusinessHoursExpiration } from "@/lib/data/business-hours";
import type { Payment, GradingRequest } from "@/lib/data/types";
import { games, cards, sets } from "@/lib/data/catalog";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "No authorized" }, { status: 401 });

  if (session.role === "grader") {
    return NextResponse.json(
      {
        error:
          "Los especialistas de graduación no tienen autorización para emitir pedidos de servicio.",
      },
      { status: 403 },
    );
  }

  const idempotencyKey = request.headers.get("idempotency-key") ?? undefined;
  if (idempotencyKey) {
    const existing = await findRequestIdByIdempotencyKey(
      session.uid,
      idempotencyKey,
    );
    if (existing)
      return NextResponse.json({ request: existing }, { status: 200 });
  }

  const payload = await request.json().catch(() => null);
  const result = createRequestSchema.safeParse(payload);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0]?.message ?? "Solicitud inválida" },
      { status: 400 },
    );
  }

  const { serviceId, addressId, shippingType, paymentMethod, items } =
    result.data;
  const service = services.find((s) => s.id === serviceId && s.isActive);
  if (!service)
    return NextResponse.json({ error: "Servicio no válido" }, { status: 400 });

  const myAddresses = [
    ...addresses.filter((d) => d.userId === session.uid),
    ...(await addressesFor(session.uid)),
  ];
  const validAddress = myAddresses.some((d) => d.id === addressId);
  if (!validAddress)
    return NextResponse.json({ error: "Dirección no válida" }, { status: 400 });

  const { request: seq } = await nextIds();
  const id = crypto.randomUUID();
  const today = todayLocal();
  const now = new Date().toISOString();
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

  const totalCards = requestItems.reduce((acc, item) => acc + item.quantity, 0);
  const availableStock = await getAvailableGradedCaseStock();

  if (result.data.paymentMethod === "transfer") {
    const hasPending = await hasActivePendingTransfer(session.uid);
    if (hasPending) {
      return NextResponse.json(
        {
          error:
            "Ya dispones de una orden de transferencia pendiente. Por favor confirma o cancela tu orden previa antes de iniciar una nueva.",
        },
        { status: 409 },
      );
    }
  }

  if (!result.data.reservationId && totalCards > availableStock) {
    return NextResponse.json(
      { error: "Capacidad operativa completa para esta fecha" },
      { status: 409 },
    );
  }

  let discountAmount = 0;
  let appliedCouponCode: string | undefined = undefined;

  if (result.data.couponCode) {
    const allDiscounts = await getDiscountCodes();
    const found = allDiscounts.find(
      (c) =>
        c.code.toUpperCase() === result.data.couponCode?.trim().toUpperCase(),
    );
    const rawSubtotal =
      requestItems.reduce((acc, item) => acc + item.quantity, 0) *
      service.pricePerCard;
    const evaluation = evaluateDiscount(found, rawSubtotal, session.uid);
    if (evaluation.ok && found && evaluation.amount) {
      discountAmount = evaluation.amount;
      appliedCouponCode = found.code;
      await recordDiscountUsage(found.code, session.uid);
    }
  }

  const totals = calculateTotals(
    requestItems,
    service.pricePerCard,
    shippingType,
    discountAmount,
  );

  const isTransfer =
    paymentMethod === "bank_transfer" || paymentMethod === "transfer";
  const transferExpiresAt = isTransfer
    ? calculateBusinessHoursExpiration(new Date(now), 48).toISOString()
    : undefined;

  const newRequest: GradingRequest = {
    id,
    userId: session.uid,
    addressId,
    trackingNumber: generateTrackingNumber(seq),
    serviceId,
    status: isTransfer ? "received" : "paid",
    idempotencyKey,
    createdAt: now,
    estimatedDate: deliveryEstimate(service.estimatedDays),
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    insuranceCost: totals.insuranceCost,
    discountCode: appliedCouponCode,
    discountAmount: discountAmount > 0 ? discountAmount : undefined,
    total: totals.total,
    paymentMethod: isTransfer ? "transfer" : "mercadopago",
    transferExpiresAt,
    cardEntries,
    items: requestItems,
  };
  const payment: Payment = {
    id: crypto.randomUUID(),
    requestId: id,
    method: paymentMethod,
    amount: totals.total,
    status: isTransfer ? "pending" : "captured",
    date: today,
  };
  await createRequest(newRequest, payment, result.data.reservationId);
  return NextResponse.json({ request: newRequest }, { status: 201 });
}
