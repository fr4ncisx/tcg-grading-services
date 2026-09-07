import { describe, expect, it } from "vitest";
import { calculateCartSummary } from "./cart-calculations";

describe("cart-calculations", () => {
  it("suma totalItems", () => {
    expect(
      calculateCartSummary([
        { cardId: 1, quantity: 2 },
        { cardId: 2, quantity: 3 },
      ]).totalItems,
    ).toBe(5);
  });

  it("vacío es 0", () => {
    expect(calculateCartSummary([]).totalItems).toBe(0);
  });
});
