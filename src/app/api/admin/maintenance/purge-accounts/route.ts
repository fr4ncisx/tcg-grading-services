import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import { purgeExpiredAccounts } from "@/lib/data/store";

export async function POST(request: Request) {
  const maintenanceKeyHeader = request.headers.get("x-maintenance-key");
  const validKey = process.env.MAINTENANCE_KEY ?? "rmc-maintenance-2026";

  const session = await getSession();
  const isAdmin = session?.role === "admin";
  const hasKey =
    Boolean(maintenanceKeyHeader) && maintenanceKeyHeader === validKey;

  if (!isAdmin && !hasKey) {
    return NextResponse.json(
      { error: "Acceso no autorizado para tareas de mantenimiento" },
      { status: 403 },
    );
  }

  const result = await purgeExpiredAccounts();

  return NextResponse.json({
    success: true,
    message: `Purga ejecutada exitosamente. ${result.purgedCount} cuenta(s) purgada(s) y anonimizada(s).`,
    purgedCount: result.purgedCount,
    userIds: result.userIds,
  });
}
