import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Wizard F6 — figuritas Panini (AC-004..007)", () => {
  test("el selector de juego filtra los sets de fútbol", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/new");

    await expect(page.locator("#wizard-set")).toContainText("Obsidian Flames");
    await expect(page.locator("#wizard-set")).not.toContainText("QA22");

    await page.getByRole("button", { name: "Fútbol — Panini" }).click();
    const setFutbol = page.locator("#wizard-set");
    await expect(setFutbol).toContainText("Catar 2022");
    await expect(setFutbol).not.toContainText("Obsidian Flames");

    await setFutbol.selectOption("7");
    await page.locator("#wizard-card").selectOption("75");
    await expect(
      page.locator("#wizard-card").getByRole("option", { selected: true }),
    ).toHaveText(/Lionel Messi #ARG20/);
  });

  test("flujo completo crea solicitud de figurita en ARS (AC-005/006/007)", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/new");

    await page.getByRole("button", { name: "Fútbol — Panini" }).click();
    await page.locator("#wizard-set").selectOption("7");
    await page.locator("#wizard-card").selectOption("75");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await expect(
      page.getByText("Lionel Messi #ARG20", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await page.getByRole("button", { name: /Express Plus/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await page
      .getByRole("radio", { name: /Av\. Corrientes/ })
      .first()
      .check();
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await expect(page.getByText("Servicio Contratado:")).toBeVisible();
    await expect(
      page.getByText("$75.000", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("$4.500", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("$79.500", { exact: true }).first(),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Confirmar Orden y Proceder al Pago/ })
      .click();

    await expect(page).toHaveURL(/\/dashboard\/requests\/\d+/, {
      timeout: 15000,
    });
    await expect(
      page.getByRole("heading", { level: 1, name: /#\d{6}/ }),
    ).toBeVisible();
    await expect(page.getByText("Pagada").first()).toBeVisible();
  });
});

test.describe("Certificado F6 demo — ZGS-000004 (AC-008)", () => {
  test("el reporte público de Messi ARG20 es dinámico y en es-AR", async ({
    page,
  }) => {
    await page.goto("/report/84910293");

    await expect(page.getByText("998").first()).toBeVisible();

    await expect(
      page.getByRole("heading", { level: 1, name: "Lionel Messi" }),
    ).toBeVisible();
    await expect(page.getByText("84910293").first()).toBeVisible();

    await expect(page.getByText("Cromo base").first()).toBeVisible();
    await expect(page.getByText("Catar 2022").first()).toBeVisible();
    await expect(page.getByText("Fútbol — Panini").first()).toBeVisible();
  });
});

test.describe("Soporte de múltiples juegos (F6)", () => {
  test("los requests de grading muestran el nombre del juego en el panel", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/requests");
    await expect(page.getByText("Pokémon").first()).toBeVisible();
    await expect(page.getByText("Fútbol").first()).toBeVisible();
  });

  test("el historial del usuario incluye links a reportes de fútbol", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/reports");
    await expect(page.getByText("Lionel Messi")).toBeVisible();
    await page
      .locator("li")
      .filter({ hasText: "Lionel Messi" })
      .getByRole("link", { name: /Certificado Oficial/i })
      .click();
    await expect(page).toHaveURL(/\/report\/84910293/);
  });
});
