import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Wizard de solicitud (4 pasos)", () => {
  test("flujo completo crea solicitud pagada con seguimiento y timeline", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/new");
    await page.waitForLoadState("networkidle");

    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await expect(
      page.getByText("Charizard ex #125/197", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await page
      .getByRole("button", { name: "Express $45.000", exact: false })
      .click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await page.getByRole("button", { name: /Internacional/ }).click();
    await page
      .getByRole("radio", { name: /Av\. Corrientes/ })
      .first()
      .check();
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await expect(page.getByText("Servicio Contratado:")).toBeVisible();
    await expect(
      page.getByText("TOTAL FINAL:", { exact: false }),
    ).toBeVisible();
    const button = page.getByRole("button", {
      name: /Confirmar Orden y Proceder al Pago/,
    });
    await expect(button).toBeEnabled();
    await button.click();

    await expect(page).toHaveURL(/\/dashboard\/requests\/\d+/, {
      timeout: 15000,
    });
    await expect(
      page.getByRole("heading", { level: 1, name: /#\d{6}/ }),
    ).toBeVisible();
    await expect(page.getByText("Pagada").first()).toBeVisible();
    await expect(page.getByText("Fecha estimada de entrega")).toBeVisible();
  });

  test("guarda una dirección nueva en el paso de envío y crea la solicitud", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/new");
    await page.waitForLoadState("networkidle");

    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await page.getByRole("button", { name: /Estándar/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    await page
      .getByRole("button", { name: /Usar una nueva dirección/i })
      .click();
    await page.locator("input#na-street").fill("Bv. Oroño 1000");
    await page.locator("input#na-city").fill("Rosario");
    await page.locator("input#na-region").fill("Santa Fe");
    await page.locator("input#na-country").fill("Argentina");
    await page.locator("input#na-postal").fill("2000");
    await page.getByRole("button", { name: "Siguiente" }).click();

    await expect(page.getByText("Servicio Contratado:")).toBeVisible();
    await page
      .getByRole("button", { name: /Confirmar Orden y Proceder al Pago/ })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/requests\/\d+/, {
      timeout: 15000,
    });
    await expect(
      page.getByRole("heading", { level: 1, name: /#\d{6}/ }),
    ).toBeVisible();
  });

  test("no permite continuar sin cartas", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/new");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(
      page.getByText(/Agrega al menos una carta para continuar/i),
    ).toBeVisible();
  });

  test("no permite continuar sin servicio", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/new");
    await page.waitForLoadState("networkidle");
    await page.locator("#wizard-set").selectOption("3");
    await page.locator("#wizard-card").selectOption("2");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(page.getByRole("heading", { name: /Paso 2:/ })).toBeVisible();
  });
});

test.describe("Listado y detalle", () => {
  test("el listado muestra las solicitudes sembradas", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/requests");
    await expect(page.getByText("#100001")).toBeVisible();
    await expect(page.getByText("#100002")).toBeVisible();
  });

  test("el detalle de una solicitud en proceso muestra su timeline", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/requests/1");
    await expect(page.getByText("#100001")).toBeVisible();
    await expect(page.getByText("En proceso").first()).toBeVisible();
    await expect(page.getByText(/Charizard ex/).first()).toBeVisible();
    await expect(page.getByText("$96.000", { exact: true })).toBeVisible();
  });

  test("una solicitud inexistente da 404", async ({ page }) => {
    await logIn(page);
    const response = await page.goto("/dashboard/requests/999999");
    expect(response?.status()).toBe(404);
  });

  test("una solicitud entregada muestra el código de seguimiento del correo", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/requests/2");
    await expect(page.getByText("CO482915673AR")).toBeVisible();
    const link = page.getByRole("link", {
      name: "Seguir en el sitio del correo",
    });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute(
      "href",
      /correoargentino\.com\.ar\/seguimiento-de-envios/,
    );
    await expect(page.getByText("Entregada").first()).toBeVisible();
  });

  test("no muestra solicitudes de otro usuario", async ({ page }) => {
    await logIn(page, true);
    await page.goto("/dashboard/requests");
    await expect(page.getByText("#100001")).not.toBeVisible();
  });
});
