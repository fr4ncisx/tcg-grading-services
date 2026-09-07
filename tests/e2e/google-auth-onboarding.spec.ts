import { expect, test } from "@playwright/test";
import { fillBirthDate } from "./helpers";

test.describe("Google Authentication & Onboarding Flow", () => {
  test("flujo con usuario existente: entra directo al Dashboard", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.getByRole("button", { name: /continuar con google/i }).click();
    await expect(
      page.getByRole("heading", { name: "Acceder con Google" }),
    ).toBeVisible();

    await page.getByRole("button", { name: /coleccionista demo/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible();
  });

  test("flujo con nuevo usuario Google: redirige obligatoriamente a /onboarding", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.getByRole("button", { name: /continuar con google/i }).click();
    await expect(
      page.getByRole("heading", { name: "Acceder con Google" }),
    ).toBeVisible();

    await page.getByRole("button", { name: /juan pérez/i }).click();

    await expect(page).toHaveURL(/\/onboarding/);
    await expect(
      page.getByRole("heading", { name: /completá tu registro/i }),
    ).toBeVisible();
  });

  test("acceso limitado: usuario con perfil incompleto es bloqueado en todas las rutas del dashboard", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /continuar con google/i }).click();
    await page.getByRole("button", { name: /sofía rossi/i }).click();
    await expect(page).toHaveURL(/\/onboarding/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/onboarding/);

    await page.goto("/dashboard/new");
    await expect(page).toHaveURL(/\/onboarding/);

    await page.goto("/dashboard/vault");
    await expect(page).toHaveURL(/\/onboarding/);

    await page.goto("/dashboard/requests");
    await expect(page).toHaveURL(/\/onboarding/);
  });

  test("cierre de sesión desde /onboarding permite cancelar y volver a /login", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /continuar con google/i }).click();
    await page.getByRole("button", { name: /juan pérez/i }).click();
    await expect(page).toHaveURL(/\/onboarding/);

    await page
      .getByRole("button", { name: /cerrar sesión \/ cambiar de cuenta/i })
      .click();

    await expect(page).toHaveURL(/\/login/);
  });

  test("completar Onboarding exitosamente habilita acceso al Dashboard", async ({
    page,
  }) => {
    const timestamp = Date.now();
    const customEmail = `test.google.${timestamp}@gmail.com`;

    await page.goto("/login");
    await page.getByRole("button", { name: /continuar con google/i }).click();

    await page.getByRole("button", { name: /usar otra cuenta/i }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Esteban");
    await page.getByLabel("Apellido").fill("Quito");
    await page.getByLabel("Correo electrónico de Google").fill(customEmail);
    await page.getByRole("button", { name: "Continuar", exact: true }).click();

    await expect(page).toHaveURL(/\/onboarding/);

    await fillBirthDate(page, "15/05/1995");

    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1155443322");

    await page.locator("input#dni").fill("39123456");

    await page.locator("input#onboarding-localidad").fill("La Plata");
    await page.keyboard.press("Tab");
    await page.locator("input#postalCode").fill("1900");
    await page.locator("input#street").fill("Av. Santa Fe 2500");

    await page.locator("input#acceptTerms").check();
    await page.getByRole("button", { name: /completar/i }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible();

    await page.goto("/onboarding");
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("usuario de Google puede crear una contraseña en su perfil e iniciar sesión con email y contraseña", async ({
    page,
  }) => {
    test.slow();
    const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const customEmail = `dual.auth.${uniqueId}@gmail.com`;
    const newPassword = "Password123!";

    await page.goto("/login");
    await page.getByRole("button", { name: /continuar con google/i }).click();
    await page.getByRole("button", { name: /usar otra cuenta/i }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Valeria");
    await page.getByLabel("Apellido").fill("López");
    await page.getByLabel("Correo electrónico de Google").fill(customEmail);
    await page.getByRole("button", { name: "Continuar", exact: true }).click();

    await expect(page).toHaveURL(/\/onboarding/);

    await fillBirthDate(page, "20/08/1992");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1144332211");
    await page.locator("input#dni").fill("36123456");
    await page.locator("input#onboarding-localidad").fill("La Plata");
    await page.keyboard.press("Tab");
    await page.locator("input#postalCode").fill("1900");
    await page.locator("input#street").fill("Calle 50 750");

    await page.locator("input#acceptTerms").check();
    await page.getByRole("button", { name: /completar/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });

    await page.goto("/dashboard/profile");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /seguridad y contraseña/i }).click();

    await expect(
      page.getByRole("heading", { name: "Crear Contraseña de Acceso" }),
    ).toBeVisible();

    await page.locator("#newPassword").fill(newPassword);
    await page.locator("#confirmPassword").fill(newPassword);
    await page.getByRole("button", { name: "Crear Contraseña" }).click();

    await expect(page.getByText("Contraseña creada")).toBeVisible({
      timeout: 10000,
    });

    await page.getByRole("button", { name: /cerrar sesión/i }).click();
    await page.waitForURL(/\/login/, { timeout: 10000 });
    await page.waitForLoadState("networkidle");

    await page.getByLabel("Correo electrónico").fill(customEmail);
    await page.getByLabel("Contraseña").fill(newPassword);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible();
  });
});
