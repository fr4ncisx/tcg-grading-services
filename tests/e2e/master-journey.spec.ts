import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";
import path from "path";
import fs from "fs";

test.describe.serial("Master E2E Journey — RMC Platform Full Lifecycle", () => {
  const screenshotsDir = path.join(
    process.cwd(),
    "artifacts",
    "master-journey",
  );
  const testImagePath = path.join(
    process.cwd(),
    "public",
    "cards",
    "charizard-ex-front.png",
  );

  test.beforeAll(async () => {
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
  });

  test("Bloque 1: Visitante & Navegación Pública", async ({ page }) => {
    // 1. Landing Page
    await page.goto("/");
    await expect(page).toHaveTitle(/Royal Mint Certification/i);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 800));
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 1600));
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(screenshotsDir, "01-landing-page.png"),
      fullPage: true,
    });

    // 2. Precios & Carrito de compras
    await page.goto("/pricing");
    await expect(
      page.getByRole("heading", {
        name: /Tarifas Oficiales de Certificación/i,
      }),
    ).toBeVisible();

    const addToCartBtn = page.getByRole("button", { name: /Agregar/i }).first();
    if (await addToCartBtn.isVisible()) {
      await addToCartBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(screenshotsDir, "02-pricing-cart-drawer.png"),
      });
      await page.keyboard.press("Escape");
    }

    // 3. Pilares de Inspección & Servicios
    await page.goto("/services");
    await expect(
      page.getByRole("heading", { name: /Los 5 pilares de inspección/i }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "03-services-pillars.png"),
    });

    // 4. Informe de Población (Heatmap)
    await page.goto("/population");
    await expect(
      page.getByRole("heading", { name: /Reporte Oficial de Población/i }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "04-population-page.png"),
    });

    // 5. Verificador de Certificados
    await page.goto("/verify");
    await expect(
      page.getByRole("heading", { name: /Verificar un certificado/i }),
    ).toBeVisible();
    const certInput = page.getByLabel("Número de certificado");
    await certInput.fill("84910291");
    await page.getByRole("button", { name: /Buscar|Verificar/i }).click();
    await expect(page).toHaveURL(/\/report\/84910291/);
    await page.screenshot({
      path: path.join(screenshotsDir, "05-public-verification.png"),
    });
  });

  test("Bloque 2: Autenticación y Ciclo del Coleccionista", async ({
    page,
  }) => {
    // 1. Signup Form Validations
    await page.goto("/signup");
    await page.getByRole("button", { name: /Crear cuenta/i }).click();
    await page.screenshot({
      path: path.join(screenshotsDir, "06-signup-validation.png"),
    });

    // 2. Login como Coleccionista
    await logIn(page, "collector");
    await expect(page).toHaveURL(/\/dashboard/);
    await page.screenshot({
      path: path.join(screenshotsDir, "07-collector-dashboard.png"),
    });

    // 2b. Menú de Notificaciones & Centro de Notificaciones
    const bellBtn = page.getByRole("button", { name: /Notificaciones/i });
    if (await bellBtn.isVisible()) {
      await bellBtn.click();
      await page.waitForTimeout(300);
      await page.screenshot({
        path: path.join(screenshotsDir, "07a-notifications-dropdown.png"),
      });

      const allNotifsLink = page.getByRole("link", {
        name: /Ver todas las notificaciones/i,
      });
      if (await allNotifsLink.isVisible()) {
        await allNotifsLink.click();
        await expect(page).toHaveURL(/\/dashboard\/notifications/);
        await expect(
          page.getByRole("heading", { name: "Centro de Notificaciones" }),
        ).toBeVisible();

        const loadMoreBtn = page.getByRole("button", {
          name: /Cargar más notificaciones/i,
        });
        if (await loadMoreBtn.isVisible()) {
          await loadMoreBtn.click();
          await page.waitForTimeout(400);
        }

        await page.screenshot({
          path: path.join(screenshotsDir, "07b-notifications-center.png"),
        });
      }
    }

    // 3. Wizard de Nueva Solicitud (4 pasos)
    await page.goto("/dashboard/new");
    await expect(
      page.getByRole("heading", { name: /Nueva Solicitud/i }),
    ).toBeVisible();

    // Paso 1: Agregar carta del catálogo
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await expect(
      page.getByText("Charizard ex #125/197", { exact: true }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "08-wizard-step1-card.png"),
    });
    await page.getByRole("button", { name: "Siguiente" }).click();

    // Paso 2: Seleccionar Servicio de Grading
    await page
      .getByRole("button", { name: "Express $45.000", exact: false })
      .click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    // Paso 3: Logística y Dirección
    await page
      .getByRole("button", { name: /Internacional/ })
      .first()
      .click();
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();

    // Paso 4: Revisión y Checkout
    await expect(page.getByText("Servicio Contratado:")).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "09-wizard-step4-review.png"),
    });
    const payBtn = page.getByRole("button", {
      name: /Confirmar Orden y Proceder al Pago/i,
    });
    await payBtn.click();

    // Confirmación y Detalle
    await expect(page).toHaveURL(/\/dashboard\/requests\/[a-zA-Z0-9-]+/, {
      timeout: 15000,
    });
    await expect(page.getByText("Pagada").first()).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "10-order-created-detail.png"),
    });

    // 4. Mis Solicitudes
    await page.goto("/dashboard/requests");
    await expect(
      page.getByRole("heading", { name: "Mis solicitudes" }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "11-requests-tabs.png"),
    });

    // 5. Mis Reportes
    await page.goto("/dashboard/reports");
    await expect(
      page.getByRole("heading", { name: "Mis Certificados y Fichas Técnicas" }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "12a-collector-reports-list.png"),
    });

    // 6. Reporte Privado del Coleccionista
    const firstReportLink = page
      .locator('a[href^="/dashboard/reports/rep-"]')
      .first();
    if (await firstReportLink.isVisible()) {
      await firstReportLink.click();
      await expect(page).toHaveURL(/\/dashboard\/reports\/rep-[a-zA-Z0-9-]+/);
      await page.screenshot({
        path: path.join(screenshotsDir, "12b-collector-master-dossier.png"),
      });
    }

    // 7. Mi Bóveda / Colección
    await page.goto("/dashboard/collection");
    await expect(
      page.getByRole("heading", { name: "Mi Bóveda de Coleccionables" }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "12c-collector-vault.png"),
    });
  });

  test("Bloque 3: Mesa de Evaluación Técnica (Grader Lab)", async ({
    page,
  }) => {
    await logIn(page, "grader");
    await page.goto("/dashboard/grader");
    await expect(
      page.getByRole("heading", { name: "Bandeja de Entrada" }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "13-grader-inbox.png"),
    });

    const firstOrderLink = page
      .locator('a[href^="/dashboard/grader/"]')
      .first();
    await expect(firstOrderLink).toBeVisible();
    await firstOrderLink.click();
    await expect(page).toHaveURL(/\/dashboard\/grader\/\d+/);

    const centeringInput = page.getByLabel("Centrado");
    if (await centeringInput.isVisible()) {
      await centeringInput.fill("9.5");
    }

    const canvas = page.locator(".cursor-crosshair");
    if (await canvas.isVisible()) {
      await canvas.click({ position: { x: 80, y: 80 } });
      await page
        .getByPlaceholder("Título del defecto", { exact: false })
        .fill("Micro-scratch superficial");
      await page
        .getByPlaceholder("Descripción pericial", { exact: false })
        .fill("Ligero roce de empaque en la esquina superior.");
      await page.getByRole("button", { name: "Guardar Marcador" }).click();
    }
    await page.screenshot({
      path: path.join(screenshotsDir, "14-grader-imperfection-canvas.png"),
    });

    if (fs.existsSync(testImagePath)) {
      const frontInput = page
        .getByText("Subir Frente")
        .locator("..")
        .locator('input[type="file"]');
      const backInput = page
        .getByText("Subir Reverso")
        .locator("..")
        .locator('input[type="file"]');
      if (await frontInput.isVisible()) {
        await frontInput.setInputFiles(testImagePath);
      }
      if (await backInput.isVisible()) {
        await backInput.setInputFiles(testImagePath);
      }
    }

    const notesTextarea = page.locator("textarea");
    if (await notesTextarea.isVisible()) {
      await notesTextarea.fill(
        "Evaluación concluida bajo luz UV y aumento 60x. Autenticidad confirmada por el laboratorio.",
      );
    }

    await page.screenshot({
      path: path.join(screenshotsDir, "15-grader-evaluacion-completed.png"),
    });

    const emitirBtn = page.getByRole("button", {
      name: "Sellar Cápsula y Emitir Certificado RMC",
    });
    if (await emitirBtn.isEnabled()) {
      await emitirBtn.click();
      await expect(page).toHaveURL(/\/dashboard\/grader/);
    }
  });

  test("Bloque 4: Reporte Técnico y Certificado Público", async ({ page }) => {
    await page.goto("/report/84910293");
    await expect(
      page.getByRole("heading", { level: 1, name: "Lionel Messi" }),
    ).toBeVisible();

    const screenSection = page.locator(".print\\:hidden");
    await expect(
      screenSection.getByText("Centrado", { exact: true }),
    ).toBeVisible();
    await expect(
      screenSection.getByText("Esquinas", { exact: true }),
    ).toBeVisible();
    await expect(
      screenSection.getByText("Bordes", { exact: true }),
    ).toBeVisible();
    await expect(
      screenSection.getByText("Superficie", { exact: true }),
    ).toBeVisible();
    await expect(
      screenSection.getByText("Tinta", { exact: true }),
    ).toBeVisible();

    await page.screenshot({
      path: path.join(screenshotsDir, "16-forensic-report-slab.png"),
    });
  });

  test("Bloque 5: Gerencia y Administración General", async ({ page }) => {
    await logIn(page, "admin");
    await page.goto("/dashboard/admin");
    await expect(
      page.getByRole("heading", { name: "Panel de Administración RMC" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Gestión de Usuarios y Roles RBAC" }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "17-admin-dashboard-metrics.png"),
    });

    await page.goto("/dashboard/admin/messages");
    await expect(
      page.getByRole("heading", { name: "Bandeja de Entrada" }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "19-admin-messages-inbox.png"),
    });
  });

  test("Bloque 6: Manejo de Errores, Seguridad y Reporte de Fallos", async ({
    page,
  }) => {
    // 1. 404 Not Found
    await page.goto("/ruta-inexistente-para-test");
    await expect(
      page.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "20-error-404-page.png"),
    });

    // 2. 403 Forbidden
    await logIn(page, "collector");
    await page.goto("/dashboard/admin");
    await expect(
      page.getByRole("heading", { name: "Zona Restringida" }),
    ).toBeVisible();
    await expect(page.getByText("Acceso Denegado · 403")).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "21-error-403-forbidden.png"),
    });

    // 3. Reporte de Fallo Técnico Integrado
    await page.goto("/support/error-report?traceId=TEST-TRACE-999");
    await expect(
      page.getByRole("heading", { name: "Reportar Fallo Técnico" }),
    ).toBeVisible();

    const traceInput = page.locator("#traceId");
    await expect(traceInput).toHaveValue("TEST-TRACE-999");

    await page.locator("#email").fill("usuario.afectado@example.com");
    await page
      .locator("#description")
      .fill(
        "Simulación de fallo técnico durante la prueba automatizada E2E de Playwright.",
      );
    await page.screenshot({
      path: path.join(screenshotsDir, "22-error-report-form.png"),
    });

    await page.getByRole("button", { name: /Enviar Reporte/i }).click();
    await expect(page.getByText("Reporte Enviado")).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, "23-error-report-success.png"),
    });
  });
});
