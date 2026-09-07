import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Listado de reportes", () => {
  test("muestra los reportes del usuario con certificado", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/reports");
    await expect(page.getByText("Umbreon VMAX")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Certificado Oficial/i }).first(),
    ).toBeVisible();
  });

  test("un usuario sin reportes ve estado vacío", async ({ page }) => {
    await logIn(page, true);
    await page.goto("/dashboard/reports");
    await expect(
      page.getByText(/Aún no tienes certificados emitidos/i),
    ).toBeVisible();
  });
});

test.describe("Detalle del reporte", () => {
  test("muestra slab, subgrados, notas y enlace a certificado público", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/reports/rep-4");
    await expect(
      page.getByRole("heading", { level: 1, name: /Lionel Messi/ }),
    ).toBeVisible();
    await expect(page.getByText("998").first()).toBeVisible();

    await expect(page.getByText("CEN").first()).toBeVisible();
    await expect(page.getByText("ESQ").first()).toBeVisible();
    await expect(page.getByText("BOR").first()).toBeVisible();
    await expect(page.getByText("SUP").first()).toBeVisible();
    await expect(page.getByText("TIN").first()).toBeVisible();

    await expect(
      page.getByText(/Espécimen impecable de fábrica/),
    ).toBeVisible();
  });

  test("un reporte de otro usuario no es accesible (404)", async ({ page }) => {
    await logIn(page, true);
    const response = await page.goto("/dashboard/reports/rep-999");
    expect(response?.status()).toBe(404);
  });

  test("reporte inexistente da 404", async ({ page }) => {
    await logIn(page);
    const response = await page.goto("/dashboard/reports/999999");
    expect(response?.status()).toBe(404);
  });
});

test.describe("R-Score en todos los grados (DoD F4)", () => {
  test("certificado grado 9 muestra su R-Score", async ({ page }) => {
    await page.goto("/report/84910291");
    await expect(page.getByText(/Mint/).first()).toBeVisible();
    await expect(page.getByText("915").first()).toBeVisible();
  });

  test("certificado grado 10 elite muestra su R-Score", async ({ page }) => {
    await page.goto("/report/84910293");
    await expect(page.getByText(/Royal Pristine/).first()).toBeVisible();
    await expect(page.getByText("998").first()).toBeVisible();
  });

  test("el reporte del usuario también muestra el R-Score", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/reports/rep-4");
    await expect(page.getByText(/Royal Pristine/).first()).toBeVisible();
    await expect(page.getByText("998").first()).toBeVisible();
  });
});

test.describe("Score sellado hasta la entrega (F7.4)", () => {
  test("certificado público sin entrega oculta el resultado (??)", async ({
    page,
  }) => {
    await page.goto("/report/84910294");
    await expect(page.getByText("??").first()).toBeVisible();
  });

  test("el reporte del usuario sin entrega muestra ??", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/reports/rep-5");
    await expect(page.getByText("Resultado Sellado").first()).toBeVisible();
  });
});
