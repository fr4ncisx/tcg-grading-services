import { expect, test } from "@playwright/test";
import { logIn, fillBirthDate } from "./helpers";

test.describe("Protección del panel", () => {
  test("sin cookie: /dashboard redirige a /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Portal de Acceso/i }),
    ).toBeVisible();
  });

  test("cookie inválida (firma rota): el DAL deniega y redirige a /login", async ({
    page,
  }) => {
    await page.context().addCookies([
      {
        name: "zgs_sesion",
        value:
          "eyJ1aWQiOjEsImVtYWlsIjoiaGFja2VyQGVtYWlsLmNvbSIsImV4cCI6OTk5OTk5OTk5OX0.firma-invalida",
        url: "http://localhost:3000",
      },
    ]);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Portal de Acceso/i }),
    ).toBeVisible();
  });

  test("con sesión válida: /login redirige a /dashboard", async ({ page }) => {
    await logIn(page);
    await page.goto("/login");
    await expect(page).toHaveURL(/\/dashboard/);
  });
});

test.describe("Inicio de sesión", () => {
  test("credenciales correctas entran al panel", async ({ page }) => {
    await logIn(page);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible();
    await expect(page.getByText("#100001")).toBeVisible();
  });

  test("credenciales incorrectas muestran error", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("clave-incorrecta");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Credenciales incorrectas")).toBeVisible();
  });

  test("redirige a la página solicitada (next /dashboard/requests)", async ({
    page,
  }) => {
    await page.goto("/dashboard/requests");
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/dashboard\/requests/);
  });

  test("next externo no produce redirección fuera del sitio", async ({
    page,
  }) => {
    await page.goto("/login?next=https://ejemplo-malicioso.example");
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await page.waitForURL(/\/dashboard/);
    expect(page.url()).not.toContain("ejemplo-malicioso");
  });
});

test.describe("Registro", () => {
  test("crea cuenta con datos de residencia y entra al panel", async ({
    page,
  }) => {
    await page.goto("/signup");
    await page.locator("input#name").fill("Ada");
    await page.locator("input#lastName").fill("Lovelace");
    await fillBirthDate(page, "10/10/1990");
    await page.locator("input#dni").fill("38123456");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1133221100");
    await page.locator("input#province").fill("Buenos Aires");
    await page.locator("input#city").fill("La Plata");
    await page.locator("input#postalCode").fill("1900");
    await page.locator("input#street").fill("Av. Corrientes 1234, Piso 4 B");
    await page.locator("input#email").fill(`ada-${Date.now()}@demo.rmc`);
    await page.locator("input#password").fill("ClaveSegura123!");
    await page.locator("input#confirmPassword").fill("ClaveSegura123!");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes y Certificados|Panel Principal/i,
      }),
    ).toBeVisible();
  });

  test("contraseñas que no coinciden no envían", async ({ page }) => {
    await page.goto("/signup");
    await page.locator("input#name").fill("Ada");
    await page.locator("input#lastName").fill("Lovelace");
    await fillBirthDate(page, "10/10/1990");
    await page.locator("input#dni").fill("38123456");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1133221100");
    await page.locator("input#province").fill("Buenos Aires");
    await page.locator("input#city").fill("La Plata");
    await page.locator("input#postalCode").fill("1900");
    await page.locator("input#street").fill("Av. Corrientes 1234, Piso 4 B");
    await page.locator("input#email").fill(`ada2-${Date.now()}@demo.rmc`);
    await page.locator("input#password").fill("ClaveSegura123!");
    await page.locator("input#confirmPassword").fill("OtraClaveDistinta!");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page.getByText("Las contraseñas no coinciden")).toBeVisible();
  });
});

test.describe("Cierre de sesión", () => {
  test("logout limpia la cookie y devuelve a /login", async ({ page }) => {
    await logIn(page);
    await page.waitForLoadState("networkidle");
    await page
      .getByRole("button", { name: /cerrar sesión/i })
      .first()
      .click();
    await page.waitForURL(/\/login/, { timeout: 10000 });
    await page.goto("/dashboard");
    await page.waitForURL(/\/login/, { timeout: 10000 });
  });
});
