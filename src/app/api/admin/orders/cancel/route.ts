import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import {
  cancelRequestAndReleaseStock,
  recordRejectedTransfer,
} from "@/lib/data/store";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const requestId = body?.requestId;
  const reason = body?.reason;

  if (typeof requestId !== "string" || !requestId) {
    return NextResponse.json(
      { error: "Identificador de pedido inválido" },
      { status: 400 },
    );
  }

  const cancelled = await cancelRequestAndReleaseStock(requestId, reason);
  if (!cancelled) {
    return NextResponse.json(
      { error: "No se encontró el pedido o ya no puede ser cancelado" },
      { status: 404 },
    );
  }

  if (cancelled.userId) {
    await recordRejectedTransfer(cancelled.userId);
  }

  return NextResponse.json({
    success: true,
    message: "Pedido cancelado y stock de graded cases liberado exitosamente",
    request: cancelled,
  });
}
