import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import { updateSystemSettings } from "@/lib/data/store";
export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin)
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  try {
    const body = await request.json();
    const acrylicSlabStock = Number(body.acrylicSlabStock);
    if (isNaN(acrylicSlabStock) || acrylicSlabStock < 0) {
      return NextResponse.json({ error: "Stock inválido" }, { status: 400 });
    }
    const stockReservations = Array.isArray(body.stockReservations)
      ? body.stockReservations
      : undefined;
    const updated = await updateSystemSettings({
      acrylicSlabStock,
      ...(stockReservations !== undefined ? { stockReservations } : {}),
    });
    return NextResponse.json({ settings: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
