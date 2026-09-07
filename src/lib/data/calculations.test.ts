import { describe, expect, it } from "vitest";
import {
  calculateTotals,
  deliveryEstimate,
  generateTrackingNumber,
  todayLocal,
} from "./calculations";

describe("calculations", () => {
  it("calcula totales domestic 10% e intl 15% sin seguro", () => {
    const domestic = calculateTotals([{ quantity: 1 }], 45000, "domestic");
    expect(domestic.subtotal).toBe(45000);
    expect(domestic.shippingCost).toBe(4500);
    expect(domestic.insuranceCost).toBe(0);
    expect(domestic.total).toBe(49500);

    const intl = calculateTotals([{ quantity: 2 }], 10000, "international");
    expect(intl.subtotal).toBe(20000);
    expect(intl.shippingCost).toBe(3000);
  });

  it("aplica descuento", () => {
    const t = calculateTotals([{ quantity: 1 }], 45000, "domestic", 11250);
    expect(t.total).toBe(38250);
  });

  it("genera tracking #100000+n", () => {
    expect(generateTrackingNumber(1)).toBe("#100001");
    expect(generateTrackingNumber(23)).toBe("#100023");
  });

  it("estima entrega y hoy local con formato yyyy-mm-dd", () => {
    expect(deliveryEstimate(5)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(todayLocal()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
