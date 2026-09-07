import { NextResponse } from "next/server";
import { registerIncidentTrace } from "@/lib/data/store";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const rawDigest =
      typeof body?.digest === "string" ? body.digest.trim() : "";
    const prefix = rawDigest
      ? `DIG-${rawDigest.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8)}`
      : "TRC";

    const traceId = await registerIncidentTrace(prefix);
    return NextResponse.json({ traceId }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error al registrar identificador de incidente" },
      { status: 500 },
    );
  }
}
