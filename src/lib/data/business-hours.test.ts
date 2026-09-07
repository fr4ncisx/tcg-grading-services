import { describe, expect, it } from "vitest";
import {
  calculateBusinessHoursExpiration,
  getTransferUrgency,
} from "./business-hours";

describe("business-hours", () => {
  it("calculates 48 business hours skipping weekends correctly", () => {
    const fridayNoon = new Date("2026-09-04T12:00:00Z");
    const expiration = calculateBusinessHoursExpiration(fridayNoon, 48);
    expect(expiration.getTime()).toBeGreaterThan(fridayNoon.getTime());

    const diffHours =
      (expiration.getTime() - fridayNoon.getTime()) / (1000 * 60 * 60);
    expect(diffHours).toBe(48 + 48);
  });

  it("calculates 48 business hours during normal week without weekends", () => {
    const mondayMorning = new Date("2026-09-07T08:00:00Z");
    const expiration = calculateBusinessHoursExpiration(mondayMorning, 48);
    const diffHours =
      (expiration.getTime() - mondayMorning.getTime()) / (1000 * 60 * 60);
    expect(diffHours).toBe(48);
  });

  it("classifies urgency into 5 distinct levels based on remaining time", () => {
    const now = new Date("2026-09-01T12:00:00Z");

    const safeExpiry = new Date("2026-09-03T04:00:00Z");
    expect(getTransferUrgency(safeExpiry, now).level).toBe("safe");

    const lowExpiry = new Date("2026-09-02T20:00:00Z");
    expect(getTransferUrgency(lowExpiry, now).level).toBe("low");

    const mediumExpiry = new Date("2026-09-02T10:00:00Z");
    expect(getTransferUrgency(mediumExpiry, now).level).toBe("medium");

    const highExpiry = new Date("2026-09-02T00:00:00Z");
    expect(getTransferUrgency(highExpiry, now).level).toBe("high");

    const criticalExpiry = new Date("2026-09-01T16:00:00Z");
    expect(getTransferUrgency(criticalExpiry, now).level).toBe("critical");

    const pastExpiry = new Date("2026-09-01T10:00:00Z");
    const pastUrgency = getTransferUrgency(pastExpiry, now);
    expect(pastUrgency.level).toBe("critical");
    expect(pastUrgency.isExpired).toBe(true);
  });
});
