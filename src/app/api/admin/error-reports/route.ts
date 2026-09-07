import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/dal";
import { getErrorReports } from "@/lib/data/store";

export async function GET() {
  try {
    await requireAdmin();
    const reports = await getErrorReports();
    return NextResponse.json({ reports });
  } catch {
    return NextResponse.json(
      { error: "Acceso no autorizado" },
      { status: 403 },
    );
  }
}
