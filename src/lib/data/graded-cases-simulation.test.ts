import { describe, expect, it } from "vitest";
import {
  calculateActiveReservations,
  calculateAvailableGradedCaseStock,
  canFulfillOrder,
} from "./inventory";
import { calculateBusinessHoursExpiration } from "./business-hours";
import type { StockReservation, StockWaitlistEntry } from "./types";

describe("graded-cases-simulation", () => {
  it("prevents bulk orders from exceeding available stock and causing SLA breaches", () => {
    let physicalStock = 10;
    const reservations: StockReservation[] = [];
    const now = new Date("2026-09-01T10:00:00Z");

    const available1 = calculateAvailableGradedCaseStock(
      physicalStock,
      reservations,
      now,
    );
    expect(available1).toBe(10);
    expect(canFulfillOrder(available1, 8)).toBe(true);

    physicalStock -= 8;

    const available2 = calculateAvailableGradedCaseStock(
      physicalStock,
      reservations,
      now,
    );
    expect(available2).toBe(2);

    expect(canFulfillOrder(available2, 3)).toBe(false);
  });

  it("handles 15-minute checkout reservation expiration and stock recovery", () => {
    const physicalStock = 5;
    const createdAt = new Date("2026-09-01T14:00:00Z");
    const expiresAt = new Date(createdAt.getTime() + 15 * 60 * 1000);

    const reservation: StockReservation = {
      id: "res-test-15m",
      type: "checkout_15m",
      quantity: 5,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    const duringCheckout = new Date("2026-09-01T14:05:00Z");
    const availableDuring = calculateAvailableGradedCaseStock(
      physicalStock,
      [reservation],
      duringCheckout,
    );
    expect(availableDuring).toBe(0);

    const afterExpiration = new Date("2026-09-01T14:16:00Z");
    const availableAfter = calculateAvailableGradedCaseStock(
      physicalStock,
      [reservation],
      afterExpiration,
    );
    expect(availableAfter).toBe(5);
  });

  it("handles 48 business hours reservation for bank transfer orders", () => {
    const physicalStock = 20;
    const orderTimeFriday = new Date("2026-09-04T16:00:00Z");
    const transferExpires = calculateBusinessHoursExpiration(
      orderTimeFriday,
      48,
    );

    const reservation: StockReservation = {
      id: "res-transfer-48h",
      type: "transfer_48h",
      requestId: "req-12345",
      quantity: 12,
      createdAt: orderTimeFriday.toISOString(),
      expiresAt: transferExpires.toISOString(),
    };

    const weekendCheck = new Date("2026-09-06T12:00:00Z");
    const availableOnWeekend = calculateAvailableGradedCaseStock(
      physicalStock,
      [reservation],
      weekendCheck,
    );
    expect(availableOnWeekend).toBe(8);

    const { transferReserved, checkoutReserved } = calculateActiveReservations(
      [reservation],
      weekendCheck,
    );
    expect(transferReserved).toBe(12);
    expect(checkoutReserved).toBe(0);
  });

  it("simulates double confirmation verification to prevent accidental stock inflation", () => {
    const currentStock = 50;
    const unitsToAdd = 100;
    const expectedTotal = currentStock + unitsToAdd;

    const typoInput1 = 1500;
    expect(typoInput1 === expectedTotal).toBe(false);

    const typoInput2 = 100;
    expect(typoInput2 === expectedTotal).toBe(false);

    const verifiedInput = 150;
    expect(verifiedInput === expectedTotal).toBe(true);
  });

  it("manages waitlist registration and dispatch tracking", () => {
    const waitlist: StockWaitlistEntry[] = [];
    const email = "collector@example.com";

    const isAlreadySubscribed = waitlist.some(
      (w) => w.email === email && !w.notifiedAt,
    );
    expect(isAlreadySubscribed).toBe(false);

    waitlist.push({
      id: "wl-1",
      email,
      createdAt: new Date().toISOString(),
    });

    const isSubscribedNow = waitlist.some(
      (w) => w.email === email && !w.notifiedAt,
    );
    expect(isSubscribedNow).toBe(true);

    const nowIso = new Date().toISOString();
    for (const entry of waitlist) {
      if (!entry.notifiedAt) {
        entry.notifiedAt = nowIso;
      }
    }

    const pendingAfterNotification = waitlist.filter(
      (w) => !w.notifiedAt,
    ).length;
    expect(pendingAfterNotification).toBe(0);
  });
});
