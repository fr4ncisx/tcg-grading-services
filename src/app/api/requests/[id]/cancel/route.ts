import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import {
  clientCancelPendingRequest,
  clientRequestRefund,
} from "@/lib/data/store";

interface Context {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: Context) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const action = body?.action ?? "cancel";

  if (action === "refund") {
    const result = await clientRequestRefund(id, session.uid);
    if (!result.ok) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, message: result.message });
  }

  const ok = await clientCancelPendingRequest(id, session.uid);
  if (!ok) {
    return NextResponse.json(
      {
        error:
          "No se puede cancelar esta orden (solo es posible cancelar órdenes pendientes de confirmación).",
      },
      { status: 400 },
    );
  }

  return NextResponse.json({
    success: true,
    message: "Orden cancelada exitosamente y graded cases liberados.",
  });
}
