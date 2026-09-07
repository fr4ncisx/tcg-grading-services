import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";
import path from "path";

test.describe.configure({ mode: "serial" });

test.describe("Ciclo de Vida y Casos Operativos Críticos", () => {
  test("rally concurrente por el ultimo stock con reserva temporal de 15 minutos", async ({
    browser,
    baseURL,
  }) => {
    const adminContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    await logIn(adminPage, "admin");

    await test.step("configurar stock a 1 unidad disponible sin reservas previas", async () => {
      const response = await adminPage.request.patch(
        `${baseURL ?? "http://localhost:3000"}/api/admin/settings`,
        {
          data: { acrylicSlabStock: 1, stockReservations: [] },
        },
      );
      expect(response.ok()).toBe(true);
    });

    const contextA = await browser.newContext();
    const pageA = await contextA.newPage();
    await logIn(pageA, "collector");

    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();
    await logIn(pageB, "collector");

    await test.step("usuario A avanza y bloquea la unica unidad por 15 minutos", async () => {
      await pageA.goto("/dashboard/new");
      await expect(pageA.locator("#wizard-card")).toBeVisible();

      await pageA.locator("#wizard-card").selectOption("1");
      await pageA.getByRole("button", { name: "Agregar al Lote" }).click();
      await expect(
        pageA.getByText("Charizard ex #125/197", { exact: true }),
      ).toBeVisible();
      await pageA.getByRole("button", { name: "Siguiente" }).click();

      await pageA
        .getByRole("button", { name: "Express $45.000", exact: false })
        .click();
      await pageA.getByRole("button", { name: "Siguiente" }).click();

      await expect(
        pageA.getByRole("heading", { name: /Paso 3:/i }),
      ).toBeVisible();
    });

    await test.step("usuario B intenta reservar simultaneamente y recibe bloqueo de stock", async () => {
      await pageB.goto("/dashboard/new");
      await expect(pageB.locator("#wizard-card")).toBeVisible();

      await pageB.locator("#wizard-card").selectOption("2");
      await pageB.getByRole("button", { name: "Agregar al Lote" }).click();

      await expect(
        pageB
          .getByText("Capacidad operativa completa para esta fecha.")
          .first(),
      ).toBeVisible();
    });

    await test.step("usuario A abandona y usuario B logra avanzar tras liberacion", async () => {
      const releasePromise = pageA.waitForResponse(
        (res) =>
          res.url().includes("/api/inventory/reserve") &&
          res.request().method() === "DELETE",
      );
      await pageA.getByRole("link", { name: "Panel Principal" }).click();
      await releasePromise;
      await expect(pageA).toHaveURL(/\/dashboard$/);

      await pageB.goto("/dashboard/new");
      await expect(pageB.locator("#wizard-card")).toBeVisible();

      await pageB.locator("#wizard-card").selectOption("2");
      await pageB.getByRole("button", { name: "Agregar al Lote" }).click();
      await pageB.getByRole("button", { name: "Siguiente" }).click();

      await pageB
        .getByRole("button", { name: "Express $45.000", exact: false })
        .click();
      await pageB.getByRole("button", { name: "Siguiente" }).click();

      await expect(
        pageB.getByRole("heading", { name: /Paso 3:/i }),
      ).toBeVisible();
    });

    await test.step("restaurar stock base a 100 unidades", async () => {
      await adminPage.request.patch(
        `${baseURL ?? "http://localhost:3000"}/api/admin/settings`,
        {
          data: { acrylicSlabStock: 100, stockReservations: [] },
        },
      );
    });

    await adminContext.close();
    await contextA.close();
    await contextB.close();
  });

  test("flujo de orden con cupon invalido, aprobacion y evaluacion tecnica por especialista", async ({
    page,
  }) => {
    await test.step("iniciar sesion como coleccionista y preparar pedido", async () => {
      await logIn(page, "collector");
      await page.goto("/dashboard/new");
      await expect(page.locator("#wizard-card")).toBeVisible();

      await page.locator("#wizard-card").selectOption("1");
      await page.getByRole("button", { name: "Agregar al Lote" }).click();
      await page.getByRole("button", { name: "Siguiente" }).click();

      await page
        .getByRole("button", { name: "Express $45.000", exact: false })
        .click();
      await page.getByRole("button", { name: "Siguiente" }).click();
    });

    await test.step("probar cupon inexistente y verificar rechazo", async () => {
      await page.locator("#discount-code").fill("CUPON_FALSO_XYZ");
      await page.getByRole("button", { name: "Aplicar" }).click();
      await expect(
        page.getByText("Código inválido o inactivo").first(),
      ).toBeVisible();
    });

    await test.step("seleccionar opciones de envio y pago por Mercado Pago", async () => {
      await page.getByRole("button", { name: /Internacional/i }).click();
      await page
        .getByRole("radio", { name: /Av\. Corrientes/i })
        .first()
        .check();
      await page.getByRole("button", { name: /Mercado Pago/i }).click();
      await page.getByRole("button", { name: "Siguiente" }).click();

      const payBtn = page.getByRole("button", {
        name: /Confirmar Orden y Proceder al Pago/i,
      });
      await expect(payBtn).toBeEnabled();
      await payBtn.click();

      await expect(page).toHaveURL(/\/dashboard\/requests\/\d+/, {
        timeout: 15000,
      });
      await expect(page.getByText("Pagada").first()).toBeVisible();
    });

    await test.step("especialista de graduacion evalua una carta en el laboratorio", async () => {
      await page.context().clearCookies();
      await logIn(page, "grader");
      await page.goto("/dashboard/grader");
      await expect(
        page.locator('a[href^="/dashboard/grader/"]').first(),
      ).toBeVisible();

      await page.locator('a[href^="/dashboard/grader/"]').first().click();
      await expect(page).toHaveURL(/\/dashboard\/grader\/\d+/);

      const testImagePath = path.join(
        __dirname,
        "../../public/cards/charizard-ex-front.webp",
      );

      const frontInput = page
        .getByText("Subir Frente")
        .locator("..")
        .locator('input[type="file"]');
      const backInput = page
        .getByText("Subir Reverso")
        .locator("..")
        .locator('input[type="file"]');

      await frontInput.setInputFiles(testImagePath);
      await backInput.setInputFiles(testImagePath);

      await expect(page.getByAltText("Frente", { exact: true })).toBeVisible();
      await expect(page.getByAltText("Reverso", { exact: true })).toBeVisible();

      await page.locator("#sub-centering").selectOption("9.5");
      await page.locator("#sub-corners").selectOption("9.5");
      await page.locator("#sub-edges").selectOption("9.5");
      await page.locator("#sub-surface").selectOption("9.5");
      await page.locator("#sub-ink").selectOption("9.5");

      await page
        .locator("textarea")
        .fill(
          "Evaluación pericial completa con centrado óptico y preservación impecable.",
        );

      const emitBtn = page.getByRole("button", {
        name: "Sellar Cápsula y Emitir Certificado",
      });
      await expect(emitBtn).toBeEnabled();

      const otpPromise = page.waitForResponse(
        (res) =>
          res.url().includes("/api/auth/otp") &&
          res.request().method() === "POST",
      );
      await emitBtn.click();
      const otpRes = await otpPromise;
      const { devOtp } = await otpRes.json();

      await page.locator('input[placeholder="123456"]').fill(devOtp);
      await page
        .getByRole("button", { name: "Firmar e Insertar Reporte" })
        .click();

      await expect(page).toHaveURL(/\/dashboard\/grader/);
    });
  });

  test("inspeccion visual de graduacion enmascarada en transito vs desenmascarada al entregar", async ({
    page,
  }) => {
    await logIn(page, "collector");

    await test.step("reporte con envio en camino exhibe score y subgrados enmascarados", async () => {
      await page.goto("/dashboard/reports/rep-1");

      await expect(
        page.getByText("SELLADO", { exact: true }).first(),
      ).toBeVisible();
      await expect(page.getByText("?? / 1000 pts")).toBeVisible();
      await expect(page.getByText("??").first()).toBeVisible();
    });

    await test.step("reporte entregado exhibe desenmascarado completo con subgrados y r-score", async () => {
      await page.goto("/dashboard/reports/rep-3");
      await expect(
        page.getByRole("heading", { name: "Pikachu with Grey Felt Hat" }),
      ).toBeVisible();

      await expect(
        page.getByText("SELLADO", { exact: true }),
      ).not.toBeVisible();
      await expect(page.getByText("815 / 1000 pts").first()).toBeVisible();
      await expect(page.getByText("Near Mint-Mint").first()).toBeVisible();
      await expect(page.getByText("84910292").first()).toBeVisible();
      await expect(page.getByText("CEN").first()).toBeVisible();
    });

    await test.step("certificado publico inmutable es accesible y valido", async () => {
      await page.goto("/report/84910292");

      await expect(
        page.getByRole("heading", { name: "Reporte Técnico de Graduación" }),
      ).toBeVisible();
      await expect(page.getByText("VERIFICADO").first()).toBeVisible();
      await expect(page.getByText("#84910292").first()).toBeVisible();
    });
  });
});

test.describe("Matriz Exhaustiva de Errores, Seguridad y Boundaries (OWASP)", () => {
  test("401 Unauthorized: intento de ingreso a rutas privadas redirige a inicio de sesion", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);

    await page.goto("/dashboard/new");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fnew/);
  });

  test("403 Forbidden: coleccionista no autorizado recibe bloqueo al entrar a panel de administracion o peritaje", async ({
    page,
  }) => {
    await logIn(page, "collector");

    await page.goto("/dashboard/admin");
    await expect(page.getByText("Acceso Denegado · 403")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Zona Restringida" }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Tu rol no tiene permisos para acceder a esta área de gestión.",
      ),
    ).toBeVisible();

    await page.goto("/dashboard/grader");
    await expect(page.getByText("Acceso Denegado · 403")).toBeVisible();
  });

  test("404 Not Found: ruta inexistente exhibe pantalla de error personalizada", async ({
    page,
  }) => {
    await page.goto("/ruta-que-no-existe-en-el-sistema-404");
    await expect(page.getByText("Error 404")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Volver al inicio" }),
    ).toBeVisible();
  });

  test("verificador de certificados con codigo no existente muestra alerta sin romper la ui", async ({
    page,
  }) => {
    await page.goto("/verify");
    const input = page.getByPlaceholder("Ej. 84910291");
    await expect(input).toBeVisible();
    await input.fill("00000000");
    await page.getByRole("button", { name: "Verificar" }).click();

    await expect(page).toHaveURL(/\/report\/00000000/);
    await expect(
      page.getByRole("heading", {
        name: "Certificado no encontrado o inactivo",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Volver al verificador" }),
    ).toBeVisible();
  });

  test("centro de reporte de incidentes y trace id valida formato de campos requeridos", async ({
    page,
  }) => {
    const traceRes = await page.request.post("/api/support/incident-trace", {
      data: { digest: "ERR_TEST" },
    });
    expect(traceRes.ok()).toBe(true);
    const { traceId } = await traceRes.json();

    await page.goto(`/support/error-report?traceId=${traceId}`);
    const submitBtn = page.getByRole("button", {
      name: "Enviar Reporte",
      exact: true,
    });
    await expect(submitBtn).toBeVisible();
    await submitBtn.click();

    await expect(
      page.getByText("El correo electrónico es obligatorio."),
    ).toBeVisible();
    await expect(
      page.getByText("La descripción de lo ocurrido es obligatoria."),
    ).toBeVisible();

    await page.locator("#email").fill("correo-invalido-sin-arroba");
    await page.locator("#description").fill("Poco");
    await submitBtn.click();

    await expect(
      page.getByText("Correo electrónico inválido (ej. tuemail@ejemplo.com)."),
    ).toBeVisible();
    await expect(
      page.getByText("La descripción debe tener al menos 10 caracteres."),
    ).toBeVisible();
  });
});
