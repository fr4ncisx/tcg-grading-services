import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import {
  releaseGradedCaseReservation,
  reserveGradedCases,
} from "@/lib/data/store";
import type { ReservationType } from "@/lib/data/types";

export async function POST(request: Request) {
  const session = await getSession();
  const body = await request.json().catch(() => null);

  const quantity = Number(body?.quantity);
  const type = (body?.type as ReservationType) || "checkout_15m";
  const requestId =
    typeof body?.requestId === "string" ? body.requestId : undefined;

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return NextResponse.json(
      { error: "Cantidad de graded cases inválida" },
      { status: 400 },
    );
  }

  const result = await reserveGradedCases(
    quantity,
    type,
    requestId,
    session?.uid,
  );
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "Capacidad operativa completa para esta fecha" },
      { status: 409 },
    );
  }

  return NextResponse.json({
    ok: true,
    reservationId: result.reservationId,
  });
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null);
  const reservationId = body?.reservationId;

  if (typeof reservationId === "string" && reservationId) {
    await releaseGradedCaseReservation(reservationId);
  }

  return NextResponse.json({ ok: true });
}
