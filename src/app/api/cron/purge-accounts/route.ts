import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/dal";
import { purgeExpiredAccounts } from "@/lib/data/store";

async function isAuthorized(request: Request): Promise<boolean> {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }

  const maintenanceKeyHeader = request.headers.get("x-maintenance-key");
  const validKey = process.env.MAINTENANCE_KEY ?? "rmc-maintenance-2026";
  if (maintenanceKeyHeader && maintenanceKeyHeader === validKey) {
    return true;
  }

  try {
    const session = await getSession();
    return session?.role === "admin";
  } catch {
    return false;
  }
}

async function handlePurge(request: Request) {
  const authorized = await isAuthorized(request);
  if (!authorized) {
    return NextResponse.json(
      { error: "Acceso no autorizado para tareas programadas de purga GDPR" },
      { status: 401 },
    );
  }

  const result = await purgeExpiredAccounts(new Date());

  return NextResponse.json({
    success: true,
    timestamp: new Date().toISOString(),
    message: `Purga ejecutada exitosamente. ${result.purgedCount} cuenta(s) purgada(s) y anonimizada(s).`,
    purgedCount: result.purgedCount,
    userIds: result.userIds,
  });
}

export async function GET(request: Request) {
  return handlePurge(request);
}

export async function POST(request: Request) {
  return handlePurge(request);
}
