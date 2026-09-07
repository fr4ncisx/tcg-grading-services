import { describe, expect, it } from "vitest";
import { safeDestination } from "./safe-destination";

describe("safeDestination", () => {
  it("acepta rutas internas válidas", () => {
    expect(safeDestination("/dashboard/requests")).toBe("/dashboard/requests");
    expect(safeDestination("/pricing?x=1")).toBe("/pricing?x=1");
  });

  it("rechaza externas, doble slash y backslash", () => {
    expect(safeDestination("https://evil.com")).toBe("/dashboard");
    expect(safeDestination("//evil.com")).toBe("/dashboard");
    expect(safeDestination("/\\evil.com")).toBe("/dashboard");
    expect(safeDestination("\\evil")).toBe("/dashboard");
  });

  it("fallback en vacío o null", () => {
    expect(safeDestination(null)).toBe("/dashboard");
    expect(safeDestination("")).toBe("/dashboard");
  });
});
