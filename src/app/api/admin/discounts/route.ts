import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import { createDiscountCode } from "@/lib/data/store";
import type { DiscountCode } from "@/lib/data/types";
export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin)
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  try {
    const body = await request.json();
    if (
      !body.code ||
      !body.type ||
      !body.value ||
      !body.scope ||
      !body.maxUses
    ) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 },
      );
    }
    const code: Omit<DiscountCode, "id"> = {
      code: body.code.toUpperCase(),
      type: body.type,
      value: Number(body.value),
      scope: body.scope,
      assignedUserId: body.assignedUserId
        ? Number(body.assignedUserId)
        : undefined,
      maxUses: Number(body.maxUses),
      currentUses: 0,
      expiresAt: body.expiresAt || undefined,
      isActive: body.isActive !== undefined ? body.isActive : true,
      oncePerUser: Boolean(body.oncePerUser),
      usedByUserIds: [],
      rewardTrigger: "manual",
    };
    const created = await createDiscountCode(code);
    return NextResponse.json({ discountCode: created });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
