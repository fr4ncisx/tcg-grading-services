import { describe, expect, it } from "vitest";
import { discountLabel, evaluateDiscount } from "./discounts";

describe("discounts", () => {
  it("rechaza código inactivo o inexistente", () => {
    const res = evaluateDiscount(
      { code: "OFF", isActive: false } as never,
      10000,
    );
    expect(res.ok).toBe(false);
    expect(res.reason).toMatch(/inválido|inactivo/i);
  });

  it("acepta código activo con 10%", () => {
    const res = evaluateDiscount(
      { code: "ON", isActive: true, type: "percentage", value: 10 } as never,
      10000,
    );
    expect(res.ok).toBe(true);
    expect(res.amount).toBe(1000);
  });

  it("rechaza código vencido", () => {
    const res = evaluateDiscount(
      {
        code: "EXPIRED",
        isActive: true,
        expiresAt: "2020-01-01T00:00:00.000Z",
      } as never,
      10000,
    );
    expect(res.ok).toBe(false);
    expect(res.reason).toMatch(/vencido/i);
  });

  it("rechaza cuando se alcanza el límite de usos máximos", () => {
    const res = evaluateDiscount(
      {
        code: "MAXED",
        isActive: true,
        maxUses: 5,
        currentUses: 5,
      } as never,
      10000,
    );
    expect(res.ok).toBe(false);
    expect(res.reason).toMatch(/límite máximo/i);
  });

  it("valida alcance individual por userId", () => {
    const coupon = {
      code: "VIP-VALERIA",
      isActive: true,
      scope: "individual",
      assignedUserId: 1,
      type: "percentage",
      value: 20,
    } as never;

    const allowed = evaluateDiscount(coupon, 10000, 1);
    expect(allowed.ok).toBe(true);
    expect(allowed.amount).toBe(2000);

    const rejected = evaluateDiscount(coupon, 10000, 2);
    expect(rejected.ok).toBe(false);
    expect(rejected.reason).toMatch(/no es válido para tu cuenta/i);
  });

  it("rechaza si oncePerUser está activo y el usuario ya lo canjeó", () => {
    const coupon = {
      code: "ONCE-ONLY",
      isActive: true,
      oncePerUser: true,
      usedByUserIds: [1, 2],
    } as never;

    const used = evaluateDiscount(coupon, 10000, 1);
    expect(used.ok).toBe(false);
    expect(used.reason).toMatch(/anteriormente/i);

    const fresh = evaluateDiscount(coupon, 10000, 3);
    expect(fresh.ok).toBe(true);
  });

  it("aplica descuento de monto fijo sin exceder subtotal", () => {
    const res = evaluateDiscount(
      { code: "FIXED", isActive: true, type: "fixed", value: 3000 } as never,
      10000,
    );
    expect(res.ok).toBe(true);
    expect(res.amount).toBe(3000);

    const clamped = evaluateDiscount(
      { code: "FIXED", isActive: true, type: "fixed", value: 15000 } as never,
      10000,
    );
    expect(clamped.ok).toBe(true);
    expect(clamped.amount).toBe(10000);
  });

  it("formatea label por tipo", () => {
    expect(discountLabel({ type: "percentage", value: 25 } as never)).toBe(
      "25% OFF",
    );
    expect(discountLabel({ type: "fixed", value: 5000 } as never)).toMatch(
      /5\.000/,
    );
  });
});
