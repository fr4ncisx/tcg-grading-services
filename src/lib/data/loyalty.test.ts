import { describe, expect, it } from "vitest";
import {
  buildLoyaltyCouponPayload,
  calculateLoyaltyExpiration,
  generateLoyaltyCouponCode,
  shouldAwardLoyaltyRule,
} from "./loyalty";
import type { LoyaltyRule } from "./types";

describe("loyalty engine", () => {
  const orderRule: LoyaltyRule = {
    id: 1,
    name: "3 Pedidos",
    triggerType: "orders_count",
    threshold: 3,
    discountType: "percentage",
    discountValue: 10,
    validityDays: 30,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  const spentRule: LoyaltyRule = {
    id: 2,
    name: "$200.000 Gastados",
    triggerType: "total_spent",
    threshold: 200000,
    discountType: "percentage",
    discountValue: 15,
    validityDays: 45,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  it("evalúa umbral por pedidos entregados", () => {
    expect(shouldAwardLoyaltyRule(orderRule, 2, 50000)).toBe(false);
    expect(shouldAwardLoyaltyRule(orderRule, 3, 50000)).toBe(true);
    expect(shouldAwardLoyaltyRule(orderRule, 5, 50000)).toBe(true);
  });

  it("evalúa umbral por volumen gastado", () => {
    expect(shouldAwardLoyaltyRule(spentRule, 1, 199999)).toBe(false);
    expect(shouldAwardLoyaltyRule(spentRule, 1, 200000)).toBe(true);
    expect(shouldAwardLoyaltyRule(spentRule, 2, 250000)).toBe(true);
  });

  it("ignora reglas inactivas", () => {
    const inactiveRule = { ...orderRule, isActive: false };
    expect(shouldAwardLoyaltyRule(inactiveRule, 10, 1000000)).toBe(false);
  });

  it("genera códigos semánticos con prefijo adecuado", () => {
    const codeOrder = generateLoyaltyCouponCode(orderRule, "TEST");
    expect(codeOrder).toBe("LOYALTY-ORD3-TEST");

    const codeSpent = generateLoyaltyCouponCode(spentRule, "ABCD");
    expect(codeSpent).toBe("LOYALTY-SPENT-ABCD");
  });

  it("calcula fecha de vencimiento según validityDays", () => {
    const base = new Date("2026-01-01T00:00:00.000Z");
    const exp = calculateLoyaltyExpiration(30, base);
    expect(exp).toBe("2026-01-31T00:00:00.000Z");
  });

  it("construye payload de cupón individual e intransferible", () => {
    const payload = buildLoyaltyCouponPayload({
      code: "LOYALTY-ORD3-9999",
      rule: orderRule,
      userId: 42,
      expiresAt: "2026-02-01T00:00:00.000Z",
    });

    expect(payload.code).toBe("LOYALTY-ORD3-9999");
    expect(payload.scope).toBe("individual");
    expect(payload.assignedUserId).toBe(42);
    expect(payload.maxUses).toBe(1);
    expect(payload.currentUses).toBe(0);
    expect(payload.oncePerUser).toBe(true);
    expect(payload.rewardTrigger).toBe("orders_count");
    expect(payload.rewardRuleId).toBe(1);
  });
});
