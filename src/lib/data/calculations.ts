export interface OrderTotals {
  subtotal: number;
  shippingCost: number;
  insuranceCost: number;
  total: number;
}

const INSURANCE_PERCENT = 0;

const FLAT_SHIPPING: Record<string, number> = {
  domestic: 4500,
  international: 3000,
};

function shippingFor(subtotal: number, shippingType: string): number {
  if (subtotal <= 0) return 0;
  return FLAT_SHIPPING[shippingType] ?? FLAT_SHIPPING.domestic;
}

export function calculateTotals(
  items: Array<{ quantity: number }>,
  pricePerCard: number,
  shippingType: string,
  discountAmount = 0,
): OrderTotals {
  const cards = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = cards * pricePerCard;
  const shippingCost = shippingFor(subtotal, shippingType);
  const insuranceCost = Math.round(subtotal * INSURANCE_PERCENT);
  const total = subtotal + shippingCost - discountAmount;
  return { subtotal, shippingCost, insuranceCost, total };
}

export function generateTrackingNumber(sequence: number): string {
  return `#${100000 + sequence}`;
}

export function deliveryEstimate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function todayLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
