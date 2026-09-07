import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Funcionalidades V2 — RMC", () => {
  test("Mi Bóveda de Coleccionables: vista del inventario patrimonial del coleccionista", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/vault");
    await expect(
      page.getByRole("heading", { name: "Mi Bóveda de Coleccionables" }),
    ).toBeVisible();
    await expect(page.getByText("Valuación Total Estimada")).toBeVisible();
    await expect(page.getByText("Piezas Certificadas")).toBeVisible();
  });

  test("Impresión PDF del Certificado Público", async ({ page }) => {
    await page.goto("/report/84910294");
    await expect(
      page.getByRole("button", { name: /Imprimir Certificado PDF/ }),
    ).toBeVisible();
  });
});
