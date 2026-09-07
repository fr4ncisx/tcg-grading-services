import type { StockReservation } from "./types";

export function isLowStock(stock: number): boolean {
  return stock < 20;
}

export function canFulfillOrder(stock: number, quantity: number): boolean {
  return stock >= quantity && quantity > 0;
}

export function isReservationActive(
  reservation: StockReservation,
  now: Date = new Date(),
): boolean {
  return new Date(reservation.expiresAt).getTime() > now.getTime();
}

export function calculateActiveReservations(
  reservations: StockReservation[] = [],
  now: Date = new Date(),
): {
  totalReserved: number;
  checkoutReserved: number;
  transferReserved: number;
  activeList: StockReservation[];
} {
  const activeList = reservations.filter((r) => isReservationActive(r, now));
  let checkoutReserved = 0;
  let transferReserved = 0;

  for (const res of activeList) {
    if (res.type === "checkout_15m") {
      checkoutReserved += res.quantity;
    } else if (res.type === "transfer_48h") {
      transferReserved += res.quantity;
    }
  }

  return {
    totalReserved: checkoutReserved + transferReserved,
    checkoutReserved,
    transferReserved,
    activeList,
  };
}

export function calculateAvailableGradedCaseStock(
  totalPhysicalStock: number,
  reservations: StockReservation[] = [],
  now: Date = new Date(),
): number {
  const { totalReserved } = calculateActiveReservations(reservations, now);
  return Math.max(0, totalPhysicalStock - totalReserved);
}
