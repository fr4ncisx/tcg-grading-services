import { test, expect } from "@playwright/test";

test.describe("Población — mapa de calor térmico y explorador de emisión (F7.1)", () => {
  test("muestra mapa, resumen agregado y selector interactivo", async ({
    page,
  }) => {
    await page.goto("/population");
    await expect(
      page.getByRole("heading", { name: "Reporte Oficial de Población" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Densidad Geográfica de Emisión" }),
    ).toBeVisible();
    await expect(page.getByText(/Total Nacional/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Córdoba" })).toBeVisible();
  });

  test("hacer clic en una provincia actualiza el listado y detalle jurisdiccional", async ({
    page,
  }) => {
    await page.goto("/population");
    await page.getByRole("button", { name: "Córdoba" }).click();
    await expect(
      page.getByRole("heading", { level: 3, name: "Córdoba" }),
    ).toBeVisible();
    await expect(page.getByText(/piezas encapsuladas/)).toBeVisible();
  });

  test("no desborda horizontalmente en 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/population");
    await expect(
      page.getByRole("heading", { name: "Reporte Oficial de Población" }),
    ).toBeVisible();
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(width).toBeLessThanOrEqual(390);
  });
});
