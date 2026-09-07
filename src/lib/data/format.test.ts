import { describe, expect, it } from "vitest";
import {
  formatARS,
  formatDate,
  formatDateEnterprise,
  formatGrade,
} from "./format";

describe("format", () => {
  it("formatea ARS sin decimales con separador de miles", () => {
    const out = formatARS(96000);
    expect(out).toContain("96.000");
    expect(out).toMatch(/\$|ARS/);
  });

  it("formatea ARS 0", () => {
    expect(formatARS(0)).toContain("0");
  });

  it("formatea fecha a dd/mm/aaaa", () => {
    expect(formatDate("2026-08-24T10:00:00.000Z")).toMatch(
      /24\/08\/2026|24\/08\/2026/,
    );
  });

  it("devuelve iso intacto si fecha inválida", () => {
    expect(formatDate("no-fecha")).toBe("no-fecha");
  });

  it("formatea fecha enterprise dd Mon, yyyy con mes Ago", () => {
    const out = formatDateEnterprise("2026-08-10T00:00:00.000Z");
    expect(out).toMatch(/Ago|Aug/i);
    expect(out).toMatch(/2026/);
  });

  it("formatea grade entero y decimal", () => {
    expect(formatGrade(8)).toBe("8");
    expect(formatGrade(8.5)).toBe("8.5");
    expect(formatGrade(10)).toBe("10");
  });
});
