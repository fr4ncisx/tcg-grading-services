import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import { updateDiscountCode } from "@/lib/data/store";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminSession();
  if (!admin)
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await updateDiscountCode(Number(id), body);
    return NextResponse.json({ discountCode: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
