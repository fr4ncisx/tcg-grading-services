import { formatARS } from "@/lib/data/format";
import type { DiscountCode } from "@/lib/data/types";

export interface ApplyDiscountResult {
  ok: boolean;
  reason?: string;
  amount?: number;
}

export function evaluateDiscount(
  code: Partial<DiscountCode> | undefined,
  subtotal: number,
  userId?: number,
  now: Date = new Date(),
): ApplyDiscountResult {
  if (!code || !code.isActive) {
    return { ok: false, reason: "Código inválido o inactivo" };
  }

  if (code.expiresAt && new Date(code.expiresAt) < now) {
    return { ok: false, reason: "El código de descuento ha vencido" };
  }

  if (
    typeof code.maxUses === "number" &&
    code.maxUses > 0 &&
    typeof code.currentUses === "number" &&
    code.currentUses >= code.maxUses
  ) {
    return {
      ok: false,
      reason: "El código ha alcanzado el límite máximo de usos",
    };
  }

  if (code.scope === "individual" && code.assignedUserId !== undefined) {
    if (!userId || code.assignedUserId !== userId) {
      return { ok: false, reason: "Este código no es válido para tu cuenta" };
    }
  }

  if (code.oncePerUser && userId && code.usedByUserIds?.includes(userId)) {
    return {
      ok: false,
      reason: "Ya has utilizado este código de descuento anteriormente",
    };
  }

  const type = code.type ?? "percentage";
  const value = code.value ?? 10;

  const calculated =
    type === "percentage"
      ? Math.round((subtotal * value) / 100)
      : Math.min(value, subtotal);

  return { ok: true, amount: Math.max(0, calculated) };
}

export function discountLabel(code: DiscountCode): string {
  return code.type === "percentage"
    ? `${code.value}% OFF`
    : `-${formatARS(code.value)}`;
}
