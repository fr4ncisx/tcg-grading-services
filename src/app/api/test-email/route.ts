import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import { SUPPORT_EMAIL } from "@/lib/data/site-config";

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin)
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  const body = await request.json().catch(() => null);
  return NextResponse.json({ success: true, to: body?.to ?? SUPPORT_EMAIL });
}
