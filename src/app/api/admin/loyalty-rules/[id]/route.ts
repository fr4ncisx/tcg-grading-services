import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import { deleteLoyaltyRule, updateLoyaltyRule } from "@/lib/data/store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await updateLoyaltyRule(Number(id), body);
    return NextResponse.json({ loyaltyRule: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const deleted = await deleteLoyaltyRule(Number(id));
    return NextResponse.json({ success: deleted });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
