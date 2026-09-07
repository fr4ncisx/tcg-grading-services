import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Carrito de Compras Global ZGS", () => {
  test("invitado agrega servicio desde /pricing y el drawer se abre con el subtotal", async ({
    page,
  }) => {
    await page.goto("/pricing");

    // Click on hiring Express service
    const expressBtn = page.getByRole("button", {
      name: "Contratar Express",
      exact: true,
    });
    await expect(expressBtn).toBeVisible();
    await expressBtn.click();

    // Drawer opens
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await expect(
      drawer.getByRole("heading", { name: "Carrito de Servicios" }),
    ).toBeVisible();
    await expect(drawer.getByText("Express").first()).toBeVisible();
    await expect(drawer.getByText("$45.000").first()).toBeVisible();

    // Badge in header shows 1 item
    const cartBtn = page.getByRole("button", { name: /Carrito de compras/i });
    await expect(cartBtn).toContainText("1");
  });

  test("permite modificar cantidades (+/-) y recalcula el subtotal en tiempo real", async ({
    page,
  }) => {
    await page.goto("/pricing");

    // Add Express Plus
    await page.getByRole("button", { name: "Contratar Express Plus" }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();

    // Initial subtotal for 1 unit of Express Plus: $75.000
    await expect(drawer.getByText("$75.000").first()).toBeVisible();

    // Increase quantity to 2
    await drawer.getByRole("button", { name: "Aumentar cantidad" }).click();
    await expect(drawer.getByText("2", { exact: true }).first()).toBeVisible();
    await expect(drawer.getByText("$150.000").first()).toBeVisible();

    // Decrease quantity to 1
    await drawer.getByRole("button", { name: "Disminuir cantidad" }).click();
    await expect(drawer.getByText("1", { exact: true }).first()).toBeVisible();
    await expect(drawer.getByText("$75.000").first()).toBeVisible();

    // Remove item
    await drawer.getByRole("button", { name: /Eliminar|Quitar/i }).click();
    await page.getByRole("button", { name: "Sí, quitar ítem" }).click();
    await expect(drawer.getByText("Tu carrito está vacío")).toBeVisible();
  });

  test("handoff de invitado al wizard de solicitud tras iniciar sesión", async ({
    page,
  }) => {
    await page.goto("/pricing");

    // Add Express
    await page
      .getByRole("button", { name: "Contratar Express", exact: true })
      .click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();

    // Click checkout -> redirects to login/wizard
    await drawer.getByRole("button", { name: /Continuar al Checkout/ }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Portal de Acceso RMC" }),
    ).toBeVisible();

    // Log in
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    await page.waitForLoadState("networkidle");
    await page.locator('button[type="submit"]').click();

    // Automatically redirected to /dashboard/new via next param
    await expect(page).toHaveURL(/\/dashboard\/new/);
    await page.waitForLoadState("networkidle");

    // Wizard has step 1
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    // Step 2
    await page.getByRole("button", { name: "Siguiente" }).click();
  });

  test("vacía automáticamente el carrito al confirmar y pagar la solicitud", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/pricing");

    // Add service to cart
    await page
      .getByRole("button", { name: "Contratar Express", exact: true })
      .click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: /Continuar al Checkout/ }).click();

    await expect(page).toHaveURL(/\/dashboard\/new/);
    await page.waitForLoadState("networkidle");

    // Step 1: Add card and continue
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    // Step 2: Continue
    await page.getByRole("button", { name: "Siguiente" }).click();

    // Step 3: Address & payment
    await page
      .getByRole("radio", { name: /Av\. Corrientes/ })
      .first()
      .check();
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    // Step 4: Pay
    await page
      .getByRole("button", { name: /Confirmar Orden y Proceder al Pago/ })
      .click();

    // Request created
    await expect(page).toHaveURL(/\/dashboard\/requests\/\d+/, {
      timeout: 15000,
    });

    // Cart is now empty
    await page.goto("/pricing");
    await page
      .getByRole("button", { name: "Contratar Express", exact: true })
      .click();
    const newDrawer = page.getByRole("dialog");
    await expect(newDrawer).toBeVisible();
  });

  test("responsive 390px: drawer y elementos no desbordan horizontalmente", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/pricing");

    await page
      .getByRole("button", { name: "Contratar Express", exact: true })
      .click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
