import { describe, expect, it } from "vitest";
import {
  effectiveStatus,
  formatServiceTurnaround,
  isScoreRevealed,
} from "./status";
import type { GradingRequest } from "./types";

function makeReq(
  overrides: Partial<GradingRequest> & {
    createdAt: string;
    status: GradingRequest["status"];
  },
): GradingRequest {
  return {
    id: "req-test",
    userId: 1,
    addressId: 1,
    trackingNumber: "#100000",
    serviceId: 1,
    estimatedDate: "2026-08-30",
    subtotal: 1000,
    shippingCost: 100,
    insuranceCost: 0,
    total: 1100,
    cardEntries: [],
    items: [],
    ...overrides,
  } as GradingRequest;
}

function minutesAgo(n: number): string {
  return new Date(Date.now() - n * 60 * 1000).toISOString();
}

describe("effectiveStatus", () => {
  it("respeta estados terminales", () => {
    for (const s of [
      "returned",
      "cancelled",
      "authentication_failed",
    ] as const) {
      const req = makeReq({ status: s, createdAt: new Date().toISOString() });
      expect(effectiveStatus(req)).toBe(s);
    }
  });

  it("deriva por tiempo: paid <2, received <5, in_progress <15, completed <30, shipped <60, delivered", () => {
    expect(
      effectiveStatus(makeReq({ status: "paid", createdAt: minutesAgo(1) })),
    ).toBe("paid");
    expect(
      effectiveStatus(makeReq({ status: "paid", createdAt: minutesAgo(3) })),
    ).toBe("received");
    expect(
      effectiveStatus(makeReq({ status: "paid", createdAt: minutesAgo(10) })),
    ).toBe("in_progress");
    expect(
      effectiveStatus(makeReq({ status: "paid", createdAt: minutesAgo(20) })),
    ).toBe("completed");
    expect(
      effectiveStatus(makeReq({ status: "paid", createdAt: minutesAgo(45) })),
    ).toBe("shipped");
    expect(
      effectiveStatus(makeReq({ status: "paid", createdAt: minutesAgo(70) })),
    ).toBe("delivered");
  });
});

describe("isScoreRevealed", () => {
  it("solo delivered revela", () => {
    const delivered = makeReq({
      status: "delivered",
      createdAt: minutesAgo(70),
    });
    expect(isScoreRevealed(delivered)).toBe(true);
    const shipped = makeReq({ status: "paid", createdAt: minutesAgo(45) });
    expect(isScoreRevealed(shipped)).toBe(false);
  });
});

describe("formatServiceTurnaround", () => {
  it("formatea rango y fallback", () => {
    expect(formatServiceTurnaround({ minDays: 4, maxDays: 7 })).toBe(
      "4 a 7 días hábiles",
    );
    expect(formatServiceTurnaround({ minDays: 5, maxDays: 5 })).toBe(
      "5 días hábiles",
    );
    expect(formatServiceTurnaround({ estimatedDays: 10 })).toBe(
      "10 días hábiles",
    );
    expect(formatServiceTurnaround({})).toBe("plazo a confirmar");
  });
});
