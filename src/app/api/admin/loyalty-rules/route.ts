import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import { createLoyaltyRule, getLoyaltyRules } from "@/lib/data/store";
import type { LoyaltyTriggerType, DiscountType } from "@/lib/data/types";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  }
  const rules = await getLoyaltyRules();
  return NextResponse.json({ loyaltyRules: rules });
}

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Acceso restringido" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const triggerType = body.triggerType as LoyaltyTriggerType;
    const threshold = Number(body.threshold);
    const discountType = body.discountType as DiscountType;
    const discountValue = Number(body.discountValue);
    const validityDays = Number(body.validityDays) || 30;
    const isActive =
      body.isActive !== undefined ? Boolean(body.isActive) : true;

    if (
      !name ||
      !["orders_count", "total_spent"].includes(triggerType) ||
      !Number.isFinite(threshold) ||
      threshold <= 0 ||
      !["percentage", "fixed"].includes(discountType) ||
      !Number.isFinite(discountValue) ||
      discountValue <= 0
    ) {
      return NextResponse.json(
        { error: "Parámetros de regla inválidos o incompletos" },
        { status: 400 },
      );
    }

    const created = await createLoyaltyRule({
      name,
      triggerType,
      threshold,
      discountType,
      discountValue,
      validityDays,
      isActive,
    });

    return NextResponse.json({ loyaltyRule: created }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
