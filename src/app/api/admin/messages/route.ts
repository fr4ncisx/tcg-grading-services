import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/dal";
import { getContactThreads } from "@/lib/data/store";

export async function GET() {
  try {
    await requireAdmin();
    const threads = await getContactThreads();
    return NextResponse.json({ threads });
  } catch {
    return NextResponse.json(
      { error: "Acceso no autorizado" },
      { status: 403 },
    );
  }
}
