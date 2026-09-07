import { expect, test } from "@playwright/test";

const pages: Array<{ path: string; h1: string }> = [
  {
    path: "/",
    h1: "Autenticación y graduación técnica oficial para cartas coleccionables",
  },
  { path: "/services", h1: "Los 5 pilares de inspección" },
  { path: "/pricing", h1: "Tarifas Oficiales de Certificación" },
  { path: "/verify", h1: "Verificar un certificado" },
  { path: "/population", h1: "Reporte Oficial de Población" },
  { path: "/contact", h1: "Contacto" },
  {
    path: "/privacy-policy",
    h1: "Política de Privacidad y Tratamiento de Datos",
  },
  { path: "/terms", h1: "Términos y Condiciones de Servicio" },
  {
    path: "/grading-policy",
    h1: "Política de Graduación, Criterios y Deslinde Postal",
  },
  { path: "/refunds", h1: "Política de Reembolsos, Cancelaciones y Garantías" },
];

test.describe("Navegación pública", () => {
  for (const p of pages) {
    test(`${p.path} tiene H1 y HTML en español`, async ({ page }) => {
      await page.goto(p.path);
      const h1 = page.getByRole("heading", { level: 1 });
      await expect(h1).toBeVisible();
      await expect(h1).toContainText(p.h1);
      await expect(page.locator("html")).toHaveAttribute("lang", /^es(-AR)?$/);
    });
  }

  test("enlaces de navegación del header llevan a sus secciones", async ({
    page,
  }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Navegación principal" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("button", { name: "Servicios" })).toBeVisible();
    for (const link of ["Precios", "Verificar", "Población", "Contacto"]) {
      await expect(nav.getByRole("link", { name: link })).toBeVisible();
    }
    await nav.getByRole("link", { name: "Verificar" }).click();
    await expect(page).toHaveURL(/\/verify/);
  });
});

test.describe("Verificador de certificados", () => {
  test("certificado válido muestra reporte", async ({ page }) => {
    await page.goto("/verify");
    await page.getByLabel("Número de certificado").fill("84910291");
    await page.getByRole("button", { name: /buscar|verificar/i }).click();
    await expect(page).toHaveURL(/\/report\/84910291/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("certificado entregado revela el grado", async ({ page }) => {
    await page.goto("/verify");
    await page.getByLabel("Número de certificado").fill("84910293");
    await page.getByRole("button", { name: /buscar|verificar/i }).click();
    await expect(page).toHaveURL(/\/report\/84910293/);
    await expect(
      page.getByText("Royal Pristine", { exact: false }).first(),
    ).toBeVisible();
  });

  test("certificado inválido muestra error", async ({ page }) => {
    await page.goto("/verify");
    await page.getByLabel("Número de certificado").fill("84910299");
    await page.getByRole("button", { name: /buscar|verificar/i }).click();
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /no encontrado o inactivo/i,
      }),
    ).toBeVisible();
  });
});

test.describe("Accesibilidad básica", () => {
  test("skips y landmarks en la landing", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
  });
});
