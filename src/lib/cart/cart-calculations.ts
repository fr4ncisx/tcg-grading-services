import type { CartItem } from "./types";

export function calculateCartSummary(items: CartItem[]) {
  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  return { items, totalItems };
}
