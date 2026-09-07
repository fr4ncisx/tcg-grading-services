import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import { registerStockWaitlist } from "@/lib/data/store";

export async function POST(request: Request) {
  const session = await getSession();
  const body = await request.json().catch(() => null);
  const email = body?.email;

  if (typeof email !== "string" || !email.trim().includes("@")) {
    return NextResponse.json(
      { error: "Ingresá un correo electrónico válido" },
      { status: 400 },
    );
  }

  const result = await registerStockWaitlist(email, session?.uid);
  return NextResponse.json(result);
}
