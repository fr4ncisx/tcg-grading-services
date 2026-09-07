import { describe, expect, it } from "vitest";
import {
  gradeLabel,
  levelForGrade,
  ROYAL_SCALE,
  ROYAL_ANOMALIES,
  getCrownLabelDetails,
} from "./scale";

describe("Escala Royal Mint Certification", () => {
  it("cada grade tiene un name único (sin duplicados)", () => {
    const nombres = ROYAL_SCALE.map((n) => n.name);
    expect(new Set(nombres).size).toBe(nombres.length);
  });

  it("el grado 10 corresponde a Royal Pristine (élite con R★)", () => {
    const diez = levelForGrade(10);
    expect(diez.name).toBe("Royal Pristine");
    expect(diez.letter).toBe("R★");
    expect(diez.isElite).toBe(true);
    expect(ROYAL_SCALE.filter((n) => n.isElite)).toHaveLength(1);
  });

  it("resuelve grados intermedios exactos y fallbacks", () => {
    expect(levelForGrade(3).letter).toBe("VG");
    expect(levelForGrade(8).name).toBe("Near Mint-Mint");
    expect(levelForGrade(0).letter).toBe("ALT");
    expect(levelForGrade(7.2).name).toBe("Near Mint");
    expect(levelForGrade(-1).name).toBe("Authentic Pure");
  });

  it("genera la label completa: grade + letter + name + R-Score", () => {
    expect(gradeLabel(9.5, 912)).toBe("9.5 / GM / GEM MINT / R-Score 912");
    expect(gradeLabel(10, 998)).toBe("10 / R★ / ROYAL PRISTINE / R-Score 998");
    expect(gradeLabel(0, 50)).toBe("ALT / AUTHENTIC ALTERED / R-Score 50");
    expect(gradeLabel(8, 805, "ERR-01")).toBe(
      "8 / NM / NEAR MINT-MINT / R-Score 805 [ERR-01]",
    );
  });

  it("asigna correctamente los Crown Labels", () => {
    expect(getCrownLabelDetails(10, { isElite: true }).labelType).toBe("gold");
    expect(getCrownLabelDetails(9.5).labelType).toBe("obsidian");
    expect(getCrownLabelDetails(9.0).labelType).toBe("amethyst");
    expect(getCrownLabelDetails(8.5).labelType).toBe("silver");
    expect(getCrownLabelDetails(8.0).labelType).toBe("silver");
    expect(getCrownLabelDetails(7.0).labelType).toBe("classic");
    expect(ROYAL_SCALE.find((s) => s.grade === 8.0)?.crownLabel).toBe("silver");
    expect(getCrownLabelDetails(8.0, { anomalyCode: "ERR-01" }).labelType).toBe(
      "amber",
    );
    expect(ROYAL_SCALE.find((s) => s.grade === -2.0)?.crownLabel).toBe("amber");
    expect(getCrownLabelDetails(0, { isAuthenticOnly: true }).labelType).toBe(
      "sapphire",
    );
    expect(getCrownLabelDetails(0, { isAltered: true }).labelType).toBe(
      "crimson",
    );
  });

  it("incluye el catálogo de anomalías de manufactura ERR", () => {
    expect(ROYAL_ANOMALIES.length).toBeGreaterThanOrEqual(8);
    expect(ROYAL_ANOMALIES.some((a) => a.code === "ERR-01")).toBe(true);
    expect(ROYAL_ANOMALIES.some((a) => a.code === "ERR-02")).toBe(true);
  });
});
