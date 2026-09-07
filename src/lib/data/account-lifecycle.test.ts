import { describe, expect, it } from "vitest";
import {
  calculateAccountDeletionStatus,
  calculateCooldownExpiration,
  canRefundOrder,
  shouldApplyCooldown,
} from "./account-lifecycle";

describe("account-lifecycle-and-security", () => {
  it("restores account when logging in within the 30-day grace period", () => {
    const requestedAt = "2026-08-01T12:00:00Z";
    const loginDay29 = new Date("2026-08-30T12:00:00Z");
    const status = calculateAccountDeletionStatus(requestedAt, loginDay29);

    expect(status.isWithinGracePeriod).toBe(true);
    expect(status.isExpired).toBe(false);
    expect(status.daysRemaining).toBeGreaterThanOrEqual(1);
  });

  it("permanently marks as expired after 30 days + 1 second", () => {
    const requestedAt = "2026-08-01T12:00:00Z";
    const requestedTime = new Date(requestedAt).getTime();
    const thirtyDaysAndOneSecond = new Date(
      requestedTime + 30 * 24 * 60 * 60 * 1000 + 1000,
    );
    const status = calculateAccountDeletionStatus(
      requestedAt,
      thirtyDaysAndOneSecond,
    );

    expect(status.isWithinGracePeriod).toBe(false);
    expect(status.isExpired).toBe(true);
    expect(status.daysRemaining).toBe(0);
  });

  it("validates refund eligibility within 48 hours of payment", () => {
    const paidAt = "2026-09-01T10:00:00Z";
    const hour20 = new Date("2026-09-02T06:00:00Z");
    const hour50 = new Date("2026-09-03T12:00:00Z");

    expect(canRefundOrder("paid", paidAt, hour20)).toBe(true);
    expect(canRefundOrder("paid", paidAt, hour50)).toBe(false);
    expect(canRefundOrder("received", paidAt, hour20)).toBe(false);
  });

  it("triggers 7-day shadow cooldown when reaching 3 rejected transfers", () => {
    expect(shouldApplyCooldown(1)).toBe(false);
    expect(shouldApplyCooldown(2)).toBe(false);
    expect(shouldApplyCooldown(3)).toBe(true);
    expect(shouldApplyCooldown(5)).toBe(true);

    const now = new Date("2026-09-01T00:00:00Z");
    const expires = calculateCooldownExpiration(now);
    const expected = new Date("2026-09-08T00:00:00Z").toISOString();
    expect(expires).toBe(expected);
  });
});
