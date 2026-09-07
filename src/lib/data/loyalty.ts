import type { DiscountCode, LoyaltyRule } from "./types";

export function shouldAwardLoyaltyRule(
  rule: LoyaltyRule,
  deliveredOrdersCount: number,
  totalSpentARS: number,
): boolean {
  if (!rule.isActive) return false;
  if (rule.triggerType === "orders_count") {
    return deliveredOrdersCount >= rule.threshold;
  }
  if (rule.triggerType === "total_spent") {
    return totalSpentARS >= rule.threshold;
  }
  return false;
}

export function generateLoyaltyCouponCode(
  rule: LoyaltyRule,
  randomSuffix?: string,
): string {
  const suffix =
    randomSuffix ||
    crypto.randomUUID().split("-")[0].substring(0, 4).toUpperCase();
  const prefix =
    rule.triggerType === "orders_count"
      ? `LOYALTY-ORD${rule.threshold}`
      : "LOYALTY-SPENT";
  return `${prefix}-${suffix}`;
}

export function calculateLoyaltyExpiration(
  validityDays: number,
  fromDate: Date = new Date(),
): string {
  const ms = validityDays * 24 * 60 * 60 * 1000;
  return new Date(fromDate.getTime() + ms).toISOString();
}

export function buildLoyaltyCouponPayload(params: {
  code: string;
  rule: LoyaltyRule;
  userId: number;
  expiresAt: string;
}): Omit<DiscountCode, "id"> {
  return {
    code: params.code,
    type: params.rule.discountType,
    value: params.rule.discountValue,
    scope: "individual",
    assignedUserId: params.userId,
    maxUses: 1,
    currentUses: 0,
    expiresAt: params.expiresAt,
    isActive: true,
    oncePerUser: true,
    usedByUserIds: [],
    rewardTrigger: params.rule.triggerType,
    rewardRuleId: params.rule.id,
  };
}
