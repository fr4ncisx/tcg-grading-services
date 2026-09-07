import { describe, expect, it } from "vitest";
import {
  calculateActiveReservations,
  calculateAvailableGradedCaseStock,
  canFulfillOrder,
  isLowStock,
  isReservationActive,
} from "./inventory";
import type { StockReservation } from "./types";

describe("inventory-cases", () => {
  const baseNow = new Date("2026-09-01T12:00:00Z");

  it("identifies low stock when under 20 units", () => {
    expect(isLowStock(19)).toBe(true);
    expect(isLowStock(20)).toBe(false);
    expect(isLowStock(100)).toBe(false);
  });

  it("checks fulfillability strictly against available quantity", () => {
    expect(canFulfillOrder(10, 5)).toBe(true);
    expect(canFulfillOrder(10, 10)).toBe(true);
    expect(canFulfillOrder(10, 11)).toBe(false);
    expect(canFulfillOrder(10, 0)).toBe(false);
  });

  it("determines if a reservation is active or expired", () => {
    const activeRes: StockReservation = {
      id: "res-1",
      type: "checkout_15m",
      quantity: 5,
      createdAt: "2026-09-01T11:50:00Z",
      expiresAt: "2026-09-01T12:05:00Z",
    };
    expect(isReservationActive(activeRes, baseNow)).toBe(true);

    const expiredRes: StockReservation = {
      id: "res-2",
      type: "checkout_15m",
      quantity: 5,
      createdAt: "2026-09-01T11:40:00Z",
      expiresAt: "2026-09-01T11:55:00Z",
    };
    expect(isReservationActive(expiredRes, baseNow)).toBe(false);
  });

  it("differentiates checkout 15m and transfer 48h active reservations", () => {
    const reservations: StockReservation[] = [
      {
        id: "res-1",
        type: "checkout_15m",
        quantity: 3,
        createdAt: "2026-09-01T11:55:00Z",
        expiresAt: "2026-09-01T12:10:00Z",
      },
      {
        id: "res-2",
        type: "transfer_48h",
        quantity: 7,
        createdAt: "2026-09-01T10:00:00Z",
        expiresAt: "2026-09-03T10:00:00Z",
      },
      {
        id: "res-3",
        type: "checkout_15m",
        quantity: 4,
        createdAt: "2026-09-01T11:30:00Z",
        expiresAt: "2026-09-01T11:45:00Z",
      },
    ];

    const result = calculateActiveReservations(reservations, baseNow);
    expect(result.checkoutReserved).toBe(3);
    expect(result.transferReserved).toBe(7);
    expect(result.totalReserved).toBe(10);
    expect(result.activeList.length).toBe(2);
  });

  it("calculates available stock without dipping below 0", () => {
    const reservations: StockReservation[] = [
      {
        id: "res-1",
        type: "checkout_15m",
        quantity: 15,
        createdAt: "2026-09-01T11:55:00Z",
        expiresAt: "2026-09-01T12:10:00Z",
      },
    ];

    expect(calculateAvailableGradedCaseStock(50, reservations, baseNow)).toBe(
      35,
    );
    expect(calculateAvailableGradedCaseStock(10, reservations, baseNow)).toBe(
      0,
    );
  });
});
