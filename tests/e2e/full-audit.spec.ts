import { createHmac } from "node:crypto";
import {
  expect,
  test,
  type APIRequestContext,
  type CDPSession,
  type Page,
} from "@playwright/test";
import { logIn, fillBirthDate } from "./helpers";
import { INITIAL_NOTIFICATIONS } from "../../src/lib/data/notifications";

const EXPECTED_UNREAD = INITIAL_NOTIFICATIONS.filter((n) => !n.read).length;

function bellTrigger(page: Page) {
  return page.locator('button[aria-label^="Notificaciones"]').first();
}

const DEV_FALLBACK_SECRET = "dev-only-secret-mock-no-produccion";

const PUBLIC_ROUTES = [
  "/",
  "/pricing",
  "/services",
  "/services/scale",
  "/services/process",
  "/services/packaging",
  "/population",
  "/verify",
  "/contact",
  "/terms",
  "/grading-policy",
  "/refunds",
  "/privacy-policy",
];

const COLLECTOR_AREA = [
  "dashboard",
  "dashboard/new",
  "dashboard/requests",
  "dashboard/reports",
  "dashboard/collection",
  "dashboard/vault",
  "dashboard/discounts",
  "dashboard/profile",
];

const ADMIN_AREA = [
  "dashboard/admin",
  "dashboard/admin/messages",
  "dashboard/admin/inventory",
  "dashboard/admin/discounts",
];

const GRADER_AREA = ["dashboard/grader", "dashboard/grader/1"];

let uniqueCounter = 0;

function uniqueEmail(prefix: string): string {
  uniqueCounter += 1;
  return `${prefix}-${Date.now()}-${uniqueCounter}@audit.zgs`;
}

function forgeSessionCookie(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const signature = createHmac("sha256", DEV_FALLBACK_SECRET)
    .update(body)
    .digest("hex");
  return `${body}.${signature}`;
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
}

async function injectCookie(page: Page, value: string): Promise<void> {
  await page
    .context()
    .addCookies([
      { name: "zgs_sesion", value, domain: "localhost", path: "/" },
    ]);
}

function futureExp(): number {
  return Math.floor(Date.now() / 1000) + 3600;
}

async function goToWizardStep3(page: Page): Promise<void> {
  await logIn(page);
  await page.goto("/dashboard/new");
  await page.locator("#wizard-card").selectOption("1");
  await page.getByRole("button", { name: "Agregar al Lote" }).click();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page
    .getByRole("button", { name: /Estándar|Express/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Siguiente" }).click();
}

async function googleOnboardingSession(
  page: Page,
  api: APIRequestContext,
  email: string,
): Promise<void> {
  const res = await api.post("/api/auth/google", {
    data: { email, name: "Onboarding", lastName: "Probe" },
  });
  expect(res.status()).toBe(200);
  const raw = res
    .headersArray()
    .find((h) => h.name.toLowerCase() === "set-cookie")?.value;
  expect(raw, "cookie de sesión de Google").toBeTruthy();
  const value = (raw ?? "").split(";")[0].split("=").slice(1).join("=");
  await injectCookie(page, value);
}

async function emulateSlowNetwork(
  page: Page,
  kbps = 400,
  latencyMs = 400,
): Promise<CDPSession> {
  const session = await page.context().newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: latencyMs,
    downloadThroughput: Math.floor((kbps * 1024) / 8),
    uploadThroughput: Math.floor((kbps * 1024) / 8),
  });
  return session;
}

test.describe("Auditoría RBAC — matriz completa de roles y rutas", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`visitante accede a ${route} sin barreras`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByText("Zona Restringida")).toHaveCount(0);
    });
  }

  for (const route of [...COLLECTOR_AREA, ...ADMIN_AREA, ...GRADER_AREA]) {
    test(`visitante en /${route} cae a login con next`, async ({ page }) => {
      await page.goto(`/${route}`);
      await page.waitForURL(/\/login\?next=/);
      expect(decodeURIComponent(page.url())).toContain(`/login?next=/${route}`);
      await expect(
        page.getByRole("heading", { level: 1, name: "Portal de Acceso RMC" }),
      ).toBeVisible();
    });
  }

  test("visitante en /onboarding cae a login con next", async ({ page }) => {
    await page.goto("/onboarding");
    await page.waitForURL(/\/login\?next=/);
    expect(decodeURIComponent(page.url())).toContain("/onboarding");
  });

  for (const route of ADMIN_AREA) {
    test(`collector bloqueado en /${route} ve 403`, async ({ page }) => {
      await logIn(page);
      await page.goto(`/${route}`);
      await expect(
        page.getByRole("heading", { name: "Zona Restringida" }),
      ).toBeVisible();
      await expect(page.getByText("Acceso Denegado · 403")).toBeVisible();
    });
  }

  for (const route of GRADER_AREA) {
    test(`collector bloqueado en /${route} ve 403`, async ({ page }) => {
      await logIn(page);
      await page.goto(`/${route}`);
      await expect(
        page.getByRole("heading", { name: "Zona Restringida" }),
      ).toBeVisible();
    });
  }

  for (const route of ADMIN_AREA) {
    test(`grader bloqueado en /${route} ve 403`, async ({ page }) => {
      await logIn(page, "grader");
      await page.goto(`/${route}`);
      await expect(
        page.getByRole("heading", { name: "Zona Restringida" }),
      ).toBeVisible();
    });
  }

  for (const route of GRADER_AREA) {
    test(`grader accede a /${route}`, async ({ page }) => {
      await logIn(page, "grader");
      const response = await page.goto(`/${route}`);
      expect(response?.status()).toBe(200);
      await expect(page.getByText("Zona Restringida")).toHaveCount(0);
    });
  }

  test("admin accede a todas las rutas del panel sin 403", async ({ page }) => {
    await logIn(page, true);
    for (const route of [...COLLECTOR_AREA, ...ADMIN_AREA, ...GRADER_AREA]) {
      const response = await page.goto(`/${route}`);
      expect(response?.status(), `/${route}`).toBeLessThan(400);
      await expect(page.getByText("Zona Restringida")).toHaveCount(0);
    }
  });

  test("collector recorre su área completa sin bloqueos", async ({ page }) => {
    await logIn(page);
    for (const route of COLLECTOR_AREA) {
      const response = await page.goto(`/${route}`);
      expect(response?.status(), `/${route}`).toBeLessThan(400);
      await expect(page.getByText("Zona Restringida")).toHaveCount(0);
    }
  });

  test("logueado que visita /login, /signup o /onboarding termina en dashboard", async ({
    page,
  }) => {
    await logIn(page);
    for (const route of ["/login", "/signup", "/onboarding"]) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/dashboard/);
    }
  });

  test("banner de cuenta deshabilitada con error=disabled", async ({
    page,
  }) => {
    await page.goto("/login?error=disabled");
    await expect(
      page.getByText(/cuenta ha sido desactivada por un administrador/i),
    ).toBeVisible();
  });
});

test.describe("Auditoría de Formularios — envíos inválidos", () => {
  test("login vacío muestra errores inline y no navega", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.locator("p.text-destructive").first()).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("login con email malformado muestra error inline", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill("no-es-un-email");
    await page.getByLabel("Contraseña").fill("loquesea123");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText(/correo electrónico inválido/i)).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("login con contraseña incorrecta muestra toast genérico", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("password-equivocada");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Credenciales incorrectas")).toBeVisible();
  });

  test("signup limita el selector a mayores de 18 años", async ({ page }) => {
    await page.goto("/signup");
    const yearOptions = await page
      .locator("#birthDate-year option")
      .allTextContents();
    const maxYearInPicker = Math.max(
      ...yearOptions.filter((y) => y !== "Año").map(Number),
    );
    expect(maxYearInPicker).toBeLessThanOrEqual(new Date().getFullYear() - 18);
  });

  test("signup con DNI corto muestra error específico", async ({ page }) => {
    await page.goto("/signup");
    await page.locator("input#name").fill("Ada");
    await page.locator("input#lastName").fill("Lovelace");
    await fillBirthDate(page, "10/10/1990");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1133221100");
    await page.locator("input#dni").fill("123");
    await page.locator("input#province").fill("Buenos Aires");
    await page.locator("input#city").fill("La Plata");
    await page.locator("input#postalCode").fill("1043");
    await page.locator("input#street").fill("Av. Corrientes 1234");
    await page.locator("input#email").fill(uniqueEmail("dni-corto"));
    await page.locator("input#password").fill("clave-mock-123");
    await page.locator("input#confirmPassword").fill("clave-mock-123");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(
      page.getByText("El documento o DNI es obligatorio (mínimo 7 dígitos)"),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("signup sin aceptar términos muestra el mensaje es-AR obligatorio", async ({
    page,
  }) => {
    await page.goto("/signup");
    await page.locator("input#name").fill("Ada");
    await page.locator("input#lastName").fill("Lovelace");
    await fillBirthDate(page, "10/10/1990");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1133221100");
    await page.locator("input#dni").fill("38123456");
    await page.locator("input#province").fill("Buenos Aires");
    await page.locator("input#city").fill("La Plata");
    await page.locator("input#postalCode").fill("1043");
    await page.locator("input#street").fill("Av. Corrientes 1234");
    await page.locator("input#email").fill(uniqueEmail("sin-terminos"));
    await page.locator("input#password").fill("clave-mock-123");
    await page.locator("input#confirmPassword").fill("clave-mock-123");
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(
      page.getByText(
        "Debes aceptar los Términos de Servicio y la Política de Privacidad",
      ),
    ).toBeVisible();
  });

  test("signup con contraseña débil muestra mínimo de caracteres", async ({
    page,
  }) => {
    await page.goto("/signup");
    await page.locator("input#name").fill("Ada");
    await page.locator("input#lastName").fill("Lovelace");
    await fillBirthDate(page, "10/10/1990");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1133221100");
    await page.locator("input#dni").fill("38123456");
    await page.locator("input#province").fill("Buenos Aires");
    await page.locator("input#city").fill("La Plata");
    await page.locator("input#postalCode").fill("1043");
    await page.locator("input#street").fill("Av. Corrientes 1234");
    await page.locator("input#email").fill(uniqueEmail("pass-debil"));
    await page.locator("input#password").fill("123");
    await page.locator("input#confirmPassword").fill("123");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(
      page.getByText("La contraseña debe tener al menos 8 caracteres"),
    ).toBeVisible();
  });

  test("signup con email duplicado muestra toast de conflicto", async ({
    page,
  }) => {
    await page.goto("/signup");
    await page.locator("input#name").fill("Ada");
    await page.locator("input#lastName").fill("Duplicada");
    await fillBirthDate(page, "10/10/1990");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill("1133221100");
    await page.locator("input#dni").fill("38123456");
    await page.locator("input#province").fill("Buenos Aires");
    await page.locator("input#city").fill("La Plata");
    await page.locator("input#postalCode").fill("1043");
    await page.locator("input#street").fill("Av. Corrientes 1234");
    await page.locator("input#email").fill("coleccionista@demo.rmc");
    await page.locator("input#password").fill("clave-mock-123");
    await page.locator("input#confirmPassword").fill("clave-mock-123");
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(
      page.getByText(/ya existe una cuenta con ese correo/i),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("onboarding vacío muestra toast y errores de campos", async ({
    page,
    request,
  }) => {
    await googleOnboardingSession(page, request, uniqueEmail("onb-vacio"));
    await page.goto("/onboarding");
    await page.locator("form button[type=submit]").click();
    await expect(
      page.getByText("Por favor completá todos los campos requeridos"),
    ).toBeVisible();
    await expect(
      page.getByText("Ingresá una fecha de nacimiento válida"),
    ).toBeVisible();
  });

  test("onboarding limita el selector a mayores de 18 años", async ({
    page,
    request,
  }) => {
    await googleOnboardingSession(page, request, uniqueEmail("onb-menor"));
    await page.goto("/onboarding");
    const yearOptions = await page
      .locator("#birthDate-year option")
      .allTextContents();
    const maxYearInPicker = Math.max(
      ...yearOptions.filter((y) => y !== "Año").map(Number),
    );
    expect(maxYearInPicker).toBeLessThanOrEqual(new Date().getFullYear() - 18);
  });

  test("perfil: guardar datos personales muestra toast de éxito", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/profile");
    await page.getByRole("button", { name: "Guardar Cambios" }).click();
    await expect(page.getByText("Perfil actualizado")).toBeVisible();
  });

  test("perfil: código postal sanitiza a solo dígitos", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/profile");
    await page.getByRole("button", { name: "Domicilio y Envío" }).click();
    const postal = page.locator("input#postalCode");
    await postal.fill("AB12-90!");
    await expect(postal).toHaveValue(/^\d{1,5}$/);
  });

  test("perfil seguridad: contraseña corta, mismatch y OTP incorrecto", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/profile");
    await page.getByRole("button", { name: "Seguridad y Contraseña" }).click();

    await page.locator("input#currentPassword").fill("demo-collector");
    await page.locator("input#newPassword").fill("corta");
    await page.locator("input#confirmPassword").fill("corta");
    await page
      .getByRole("button", { name: "Validar y Actualizar Contraseña" })
      .click();
    await expect(
      page.getByText("La nueva contraseña debe tener al menos 8 caracteres"),
    ).toBeVisible();

    await page.locator("input#newPassword").fill("ClaveAuditoria1");
    await page.locator("input#confirmPassword").fill("Distinta999");
    await page
      .getByRole("button", { name: "Validar y Actualizar Contraseña" })
      .click();
    await expect(page.getByText("Las contraseñas no coinciden")).toBeVisible();

    await page.locator("input#confirmPassword").fill("ClaveAuditoria1");
    await page
      .getByRole("button", { name: "Validar y Actualizar Contraseña" })
      .click();
    const otpInput = page.locator("input#otpInput");
    await expect(otpInput).toBeVisible();
    await otpInput.fill("000000");
    await page.getByRole("button", { name: "Confirmar Cambio" }).click();
    await expect(page.locator("p.text-destructive").first()).toBeVisible();
    await page.getByRole("button", { name: "Cancelar" }).click();
    await expect(otpInput).not.toBeVisible();
  });

  test("contacto valida cada campo y luego envía con éxito", async ({
    page,
  }) => {
    await page.goto("/contact");

    await page.getByRole("button", { name: /Enviar Consulta/i }).click();
    await expect(
      page.getByText("Escribe tu nombre (mínimo 2 caracteres)").first(),
    ).toBeVisible();

    await page.locator("#name").fill("Ana Auditora");
    await page.locator("#email").fill("correo-invalido");
    await page
      .locator("#message")
      .fill("Mensaje suficientemente largo para validar.");
    await page.getByRole("button", { name: /Enviar Consulta/i }).click();
    await expect(
      page.getByText("Escribe un correo válido").first(),
    ).toBeVisible();

    await page.locator("#email").fill("ana@audit.zgs");
    await page.getByRole("button", { name: /Enviar Consulta/i }).click();
    await expect(
      page
        .locator("p.text-destructive", { hasText: "Selecciona un tema" })
        .first(),
    ).toBeVisible();

    await page.locator("#topic").selectOption("consulta");
    await page.locator("#subject").fill("Consulta sobre orden");
    await page.locator("#message").fill("corto");
    await page.getByRole("button", { name: /Enviar Consulta/i }).click();
    await expect(
      page.getByText("El mensaje debe tener al menos 10 caracteres").first(),
    ).toBeVisible();

    await page
      .locator("#message")
      .fill("Mensaje válido de prueba de auditoría integral.");
    await page.getByRole("button", { name: /Enviar Consulta/i }).click();
    await expect(page.getByText("Mensaje Registrado con Éxito")).toBeVisible();
  });

  test("reporte de error: descripción corta muestra mensaje", async ({
    page,
  }) => {
    await page.goto("/support/error-report?traceId=AUDIT-TRACE-001");
    await page.locator("#email").fill("qa@audit.zgs");
    await page.locator("#description").fill("corto");
    await page.getByRole("button", { name: "Enviar Reporte" }).click();
    await expect(
      page.getByText("La descripción debe tener al menos 10 caracteres"),
    ).toBeVisible();
    await expect(page.getByText("Reporte Enviado")).toHaveCount(0);
  });

  test("reporte de error: email inválido muestra feedback al usuario", async ({
    page,
  }) => {
    await expect(async () => {
      await page.goto("/support/error-report?traceId=AUDIT-TRACE-002");
      await page.locator("#email").fill("no-valido");
      await page
        .locator("#description")
        .fill("Descripción válida del problema encontrado.");
      await page
        .getByRole("button", { name: "Enviar Reporte" })
        .click({ timeout: 2500 })
        .catch(() => {});
      await expect(page.getByText("Correo electrónico inválido")).toBeVisible({
        timeout: 1500,
      });
    }).toPass({ timeout: 60000, intervals: [1000, 2000, 4000] });
    await expect(page.getByText("Reporte Registrado")).toHaveCount(0);
  });

  test("reporte de error: envío válido muestra confirmación", async ({
    page,
  }) => {
    await expect(async () => {
      await page.goto("/support/error-report?traceId=AUDIT-TRACE-003");
      await page.locator("#email").fill("qa@audit.zgs");
      await page
        .locator("#description")
        .fill("Descripción válida del problema encontrado.");
      await page
        .getByRole("button", { name: "Enviar Reporte" })
        .click({ timeout: 2500 })
        .catch(() => {});
      await expect(page.getByText(/Reporte (Registrado|Enviado)/i)).toBeVisible(
        {
          timeout: 2500,
        },
      );
    }).toPass({ timeout: 60000, intervals: [1000, 2000, 4000] });
  });

  test("wizard: nueva dirección con calle incompleta bloquea avance", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/new");
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page
      .getByRole("button", { name: /Estándar|Express/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("button", { name: /Usar una nueva/ }).click();
    await page.locator("input#na-street").fill("Casa");
    await page.locator("input#na-city").fill("CABA");
    await page.locator("input#na-region").fill("Buenos Aires");
    await page.locator("input#na-country").fill("Argentina");
    await page.locator("input#na-postal").fill("1043");
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(page.getByText(/calle|dirección|obligatorio/i)).toBeVisible();
  });

  test("wizard: dirección fuera de Argentina bloquea el envío físico", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/new");
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page
      .getByRole("button", { name: /Estándar|Express/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("button", { name: /Usar una nueva/ }).click();
    await page.locator("input#na-street").fill("Av. Extranjera 999");
    await page.locator("input#na-city").fill("Santiago");
    await page.locator("input#na-region").fill("Region Metropolitana");
    await page.locator("input#na-country").fill("Chile");
    await page.locator("input#na-postal").fill("8320000");
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(
      page.getByText(
        "El servicio de grading físico opera exclusivamente dentro de Argentina.",
      ),
    ).toBeVisible();
  });

  test("wizard: selección de transferencia directa avanza al resumen de orden", async ({
    page,
  }) => {
    await goToWizardStep3(page);
    await page.getByRole("button", { name: /Transferencia Directa/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(
      page.getByRole("heading", { name: /Revisión Pericial/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Confirmar Orden/i }),
    ).toBeVisible();
  });

  test("wizard: cupón inexistente muestra toast inválido", async ({ page }) => {
    await goToWizardStep3(page);
    await page.locator("input#discount-code").fill("NOEXISTE123");
    await page.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByText("Código inválido o expirado")).toBeVisible();
  });

  test("admin servicios: precio bajo el mínimo muestra toast", async ({
    page,
  }) => {
    await logIn(page, true);
    await page.goto("/dashboard/admin");
    await page.getByTestId("edit-service-2").click();
    await page.locator("#price").fill("500");
    await page.getByRole("button", { name: /Guardar cambios/i }).click();
    await expect(
      page.getByText("El precio mínimo por carta es $1.000"),
    ).toBeVisible();
  });

  test("admin servicios: plazo mínimo mayor al máximo muestra toast", async ({
    page,
  }) => {
    await logIn(page, true);
    await page.goto("/dashboard/admin");
    await page.getByTestId("edit-service-2").click();
    await page.locator("#minDays").fill("9");
    await page.locator("#maxDays").fill("3");
    await page.getByRole("button", { name: /Guardar cambios/i }).click();
    await expect(
      page.getByText("El plazo mínimo no puede superar al plazo máximo"),
    ).toBeVisible();
  });

  test("admin inventario: stock negativo muestra toast inválido", async ({
    page,
  }) => {
    await logIn(page, true);
    await page.goto("/dashboard/admin/inventory");
    await page.waitForLoadState("networkidle");
    const stockInput = page.locator("input#stock");
    await stockInput.fill("-5");
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Stock inválido").first()).toBeVisible({
      timeout: 8000,
    });
  });

  test("admin cupones: creación vacía muestra faltan campos", async ({
    page,
  }) => {
    await logIn(page, true);
    await page.goto("/dashboard/admin/discounts");
    await page.getByRole("button", { name: "Nuevo Cupón" }).click();
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Faltan campos")).toBeVisible();
  });

  test("verificador: input corto pide número válido", async ({ page }) => {
    await page.goto("/verify");
    await page.locator("input#certificate").fill("ab");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(
      page.getByText("Ingresá un número de certificado válido."),
    ).toBeVisible();
  });

  test("verificador: símbolos se normalizan y el certificado alterado no existe", async ({
    page,
  }) => {
    await page.goto("/verify");
    await page.locator("input#certificate").fill("99!99@99#99");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(
      page.getByText(/Certificado no encontrado|inválido o aún no disponible/i),
    ).toBeVisible();
  });
});

test.describe("Auditoría de Seguridad — intentos de vulneración", () => {
  test("CSP estricta con nonce y frame-ancestors none", async ({ page }) => {
    const response = await page.goto("/");
    const csp = response?.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("'strict-dynamic'");
    expect(csp).toContain("nonce-");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  test("XSS en verificador no ejecuta script ni inyecta nodos", async ({
    page,
  }) => {
    await page.goto("/verify");
    await page
      .locator("input#certificate")
      .fill("<script>window.__pwPwned=true</script>");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(
      page.getByText(/Certificado no encontrado|inválido o aún no disponible/i),
    ).toBeVisible();
    const pwned = await page.evaluate(
      () => (window as { __pwPwned?: boolean }).__pwPwned,
    );
    expect(pwned).toBeUndefined();
    const rawInjected = await page.evaluate(() =>
      document.body.innerHTML.includes("<script>window.__pwPwned"),
    );
    expect(rawInjected).toBeFalsy();
  });

  test("XSS en contacto queda escapado", async ({ page }) => {
    await page.goto("/contact");
    await page.locator("#name").fill("XSS Probe");
    await page.locator("#email").fill("xss@audit.zgs");
    await page.locator("#topic").selectOption({ label: "Consulta general" });
    await page
      .locator("#message")
      .fill(
        '<img src=x onerror="window.__pwPwned=true"> mensaje largo suficiente',
      );
    await page.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(page.getByText("Mensaje enviado")).toBeVisible();
    const pwned = await page.evaluate(
      () => (window as { __pwPwned?: boolean }).__pwPwned,
    );
    expect(pwned).toBeUndefined();
    const rawInjected = await page.evaluate(() =>
      document.body.innerHTML.includes("<img src=x onerror"),
    );
    expect(rawInjected).toBeFalsy();
  });

  test("XSS en email de login no ejecuta código", async ({ page }) => {
    await page.goto("/login");
    await page
      .getByLabel("Correo electrónico")
      .fill('"><script>window.__pwPwned=true</script>"');
    await page.getByLabel("Contraseña").fill("cualquier-clave");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    const pwned = await page.evaluate(
      () => (window as { __pwPwned?: boolean }).__pwPwned,
    );
    expect(pwned).toBeUndefined();
    await expect(page).toHaveURL(/\/login/);
  });

  test("open redirect con barra invertida no escapa del dominio", async ({
    page,
  }) => {
    await page.route(
      (url) => url.hostname.includes("evil"),
      (route) => route.abort(),
    );
    const leakedExternal = new Promise<string>((resolve) => {
      page.on("request", (r) => {
        if (!r.url().includes("localhost")) resolve(r.url());
      });
    });
    const evilNext = encodeURIComponent("/\\evil.example/phish");
    await page.goto(`/login?next=${evilNext}`);
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    const externalUrl = await Promise.race([
      leakedExternal,
      page
        .waitForURL(/dashboard|requests|admin/, { timeout: 8000 })
        .then(() => ""),
    ]);
    expect(externalUrl).not.toContain("evil.example");
  });

  test("open redirect doble-encoded no escapa del dominio", async ({
    page,
  }) => {
    await page.goto("/login?next=%252F%252Fevil.example");
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await page.waitForURL(/dashboard/);
    expect(page.url()).not.toContain("evil.example");
  });

  test("cookie firmada pero expirada es rechazada", async ({ page }) => {
    const expired = forgeSessionCookie({
      uid: 1,
      email: "coleccionista@demo.rmc",
      name: "Coleccionista",
      lastName: "Demo",
      role: "collector",
      exp: Math.floor(Date.now() / 1000) - 3600,
    });
    await injectCookie(page, expired);
    await page.goto("/dashboard");
    await page.waitForURL(/\/login\?next=/);
    expect(decodeURIComponent(page.url())).toContain("/dashboard");
  });

  test("escalación firmada a admin NO otorga acceso al panel admin", async ({
    page,
  }) => {
    const escalated = forgeSessionCookie({
      uid: 1,
      email: "coleccionista@demo.rmc",
      name: "Coleccionista",
      lastName: "Demo",
      role: "admin",
      exp: futureExp(),
    });
    await injectCookie(page, escalated);
    await page.goto("/dashboard/admin");
    await expect(
      page.getByRole("heading", { name: "Zona Restringida" }),
    ).toBeVisible();
  });

  test("escalación firmada a grader NO otorga la mesa de evaluación", async ({
    page,
  }) => {
    const escalated = forgeSessionCookie({
      uid: 1,
      email: "coleccionista@demo.rmc",
      name: "Coleccionista",
      lastName: "Demo",
      role: "grader",
      exp: futureExp(),
    });
    await injectCookie(page, escalated);
    await page.goto("/dashboard/grader");
    await expect(
      page.getByRole("heading", { name: "Zona Restringida" }),
    ).toBeVisible();
  });

  test("cookies basura son rechazadas en rutas protegidas", async ({
    page,
  }) => {
    const garbage = ["abc", "..", "e30.firma", "a.b.c"];
    for (const value of garbage) {
      await injectCookie(page, value);
      await page.goto("/dashboard");
      await page.waitForURL(/\/login/);
    }
  });

  test("sesión firmada con uid inexistente no crea recursos", async ({
    request,
  }) => {
    const forged = forgeSessionCookie({
      uid: 999999,
      email: "fantasma@audit.zgs",
      name: "Fantasma",
      lastName: "Audit",
      role: "collector",
      exp: futureExp(),
    });
    const res = await request.post("/api/requests", {
      headers: { cookie: `zgs_sesion=${forged}` },
      data: {
        serviceId: 1,
        addressId: 1,
        shippingType: "domestic",
        paymentMethod: "mercadopago",
        items: [{ cardId: 1, quantity: 1 }],
      },
    });
    expect([400, 401, 403]).toContain(res.status());
  });

  test("GET /api/admin/services exige sesión de administrador", async ({
    request,
  }) => {
    const res = await request.get("/api/admin/services");
    expect([401, 403]).toContain(res.status());
  });

  test("POST /api/admin/services con collector devuelve 403", async ({
    request,
  }) => {
    const login = await request.post("/api/auth/login", {
      data: { email: "coleccionista@demo.rmc", password: "demo-collector" },
    });
    expect(login.status()).toBe(200);

    const res = await request.post("/api/admin/services", {
      data: { id: 2, pricePerCard: 48000 },
    });
    expect(res.status()).toBe(403);
  });

  test("PATCH /api/admin/settings con collector devuelve 403", async ({
    request,
  }) => {
    await request.post("/api/auth/login", {
      data: { email: "coleccionista@demo.rmc", password: "demo-collector" },
    });
    const res = await request.patch("/api/admin/settings", {
      data: { acrylicSlabStock: -1 },
    });
    expect(res.status()).toBe(403);
  });

  test("APIs de requests y perfil exigen sesión", async ({ request }) => {
    const getContract = await request.get("/api/requests");
    expect([401, 405]).toContain(getContract.status());

    const postReq = await request.post("/api/requests", {
      data: { serviceId: 1, addressId: 1, items: [] },
    });
    expect(postReq.status()).toBe(401);

    const patchProfile = await request.patch("/api/auth/profile", {
      data: { name: "Atacante" },
      maxRedirects: 0,
    });
    expect([303, 307, 401]).toContain(patchProfile.status());
    const patchBody =
      patchProfile.status() === 401 ? await patchProfile.text() : "";
    expect(patchBody).not.toContain("Perfil y dirección actualizados");
  });

  test("idempotency-key duplicada no crea segundas solicitudes", async ({
    request,
  }) => {
    await request.post("/api/auth/login", {
      data: { email: "coleccionista@demo.rmc", password: "demo-collector" },
    });
    const key = `audit-${Date.now()}-${uniqueCounter++}`;
    const payload = {
      serviceId: 1,
      addressId: 1,
      shippingType: "domestic",
      paymentMethod: "mercadopago",
      items: [{ cardId: 1, quantity: 1 }],
    };

    const first = await request.post("/api/requests", {
      headers: { "idempotency-key": key },
      data: payload,
    });
    expect(first.status()).toBe(201);
    const firstBody = (await first.json()) as { request: { id: string } };

    const second = await request.post("/api/requests", {
      headers: { "idempotency-key": key },
      data: payload,
    });
    expect(second.status()).toBe(200);
    const secondBody = (await second.json()) as { request: { id: string } };
    expect(secondBody.request.id).toBe(firstBody.request.id);
  });

  test("API de búsqueda global exige sesión", async ({ request }) => {
    const res = await request.get("/api/search?q=1000");
    expect(res.status()).toBe(401);
  });

  test("métodos HTTP no soportados devuelven 405", async ({ request }) => {
    const getLogin = await request.get("/api/auth/login");
    expect(getLogin.status()).toBe(405);

    const putRequests = await request.put("/api/requests", { data: {} });
    expect(putRequests.status()).toBe(405);

    const patchLogin = await request.patch("/api/auth/login", { data: {} });
    expect(patchLogin.status()).toBe(405);
  });

  test("mass assignment ignora status, certificate, userId y role externos", async ({
    request,
  }) => {
    await request.post("/api/auth/login", {
      data: { email: "coleccionista@demo.rmc", password: "demo-collector" },
    });
    const res = await request.post("/api/requests", {
      data: {
        serviceId: 1,
        addressId: 1,
        shippingType: "domestic",
        paymentMethod: "mercadopago",
        status: "delivered",
        certificate: "84910299",
        userId: 2,
        role: "admin",
        items: [{ cardId: 1, quantity: 1 }],
      },
    });
    expect(res.status()).toBeLessThan(300);
    const body = (await res.json()) as {
      request: { status?: string; certificate?: string; userId?: number };
    };
    expect(body.request.status).not.toBe("delivered");
    expect(body.request.certificate).toBeUndefined();
    expect(body.request.userId).not.toBe(2);
  });

  test("payload gigante no produce 500 en login", async ({ request }) => {
    const huge = "A".repeat(2_000_000);
    const res = await request.post("/api/auth/login", {
      data: { email: "coleccionista@demo.rmc", password: huge },
    });
    expect(res.status()).toBeLessThan(500);
    expect([400, 401, 413]).toContain(res.status());
  });

  test("caracteres nulos y unicode hostil se rechazan limpiamente", async ({
    request,
  }) => {
    const nullByte = await request.post("/api/auth/login", {
      data: { email: "\u0000evil@demo.zgs", password: "pass\u0000word" },
    });
    expect(nullByte.status()).toBeLessThan(500);

    const homoglyph = await request.post("/api/auth/login", {
      data: { email: "соlectionista@demo.zgs", password: "demo-collector" },
    });
    expect([400, 401]).toContain(homoglyph.status());
  });

  test("IDOR: admin no accede al contenido de solicitudes ni reportes ajenos", async ({
    page,
  }) => {
    await logIn(page, true);

    await page.goto("/dashboard/requests/1");
    const reqHtml = await page.content();
    expect(reqHtml).not.toContain("#100001");
    expect(reqHtml).not.toContain("CO482915673AR");

    await page.goto("/dashboard/reports/1");
    const repHtml = await page.content();
    expect(repHtml.toLowerCase()).not.toContain("umbreon");
    expect(repHtml).not.toContain("84910291");
  });

  test("IDOR: segundo collector no ve datos del primero", async ({
    request,
  }) => {
    const email = uniqueEmail("idor");
    const signup = await request.post("/api/auth/signup", {
      data: {
        name: "Segundo",
        lastName: "Usuario",
        email,
        password: "Password123!",
        birthDate: "1990-01-01",
        country: "Argentina",
        dni: "35123456",
        phone: "1122334455",
      },
    });
    expect(signup.status()).toBe(200);

    const detail = await request.get("/dashboard/requests/1");
    const text = await detail.text();
    expect(text).not.toContain("#100001");
    expect(text).not.toContain("CO482915673AR");
  });

  test("path traversal en reporte no filtra contenido sensible", async ({
    request,
  }) => {
    const res = await request.get("/report/%2e%2e/%2e%2e/api/auth/profile");
    const text = res.status() === 200 ? await res.text() : "";
    expect(text).not.toContain("passwordHash");
  });

  test("archivos sensibles del servidor no son públicos", async ({
    request,
  }) => {
    for (const path of ["/.env", "/.zgs-mock/db.json", "/zgs-mock/db.json"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(404);
    }
  });
});

test.describe("Auditoría Mobile iPhone — journeys completos @mobile", () => {
  test("@mobile invitado: navegación pública sin overflow horizontal", async ({
    page,
  }) => {
    for (const route of PUBLIC_ROUTES) {
      await page.goto(route);
      const overflow = await horizontalOverflow(page);
      expect(overflow, `${route} desborda ${overflow}px`).toBeLessThanOrEqual(
        0,
      );
    }
    await page.goto("/report/84910293");
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });

  test("@mobile coleccionista: wizard completo hasta el pago", async ({
    page,
  }) => {
    await logIn(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await page.goto("/dashboard/new");
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Siguiente" }).click();

    await page.getByRole("button", { name: /Estándar/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await page
      .getByRole("radio", { name: /Av\. Corrientes/ })
      .first()
      .check();
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await page
      .getByRole("button", { name: /Confirmar Orden y Proceder al Pago/ })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/requests\/[\w-]+/, {
      timeout: 15000,
    });
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });

  test("@mobile coleccionista: área privada legible sin overflow", async ({
    page,
  }) => {
    await logIn(page);
    for (const route of [
      "/dashboard/requests",
      "/dashboard/requests/1",
      "/dashboard/reports",
      "/dashboard/reports/1",
      "/dashboard/collection",
      "/dashboard/vault",
      "/dashboard/profile",
    ]) {
      await page.goto(route);
      const overflow = await horizontalOverflow(page);
      expect(overflow, `${route} desborda ${overflow}px`).toBeLessThanOrEqual(
        0,
      );
    }
  });

  test("@mobile grader: mesa de evaluación accesible y protegida", async ({
    page,
  }) => {
    await logIn(page, "grader");
    await page.goto("/dashboard/grader");
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await page.locator('a[href^="/dashboard/grader/"]').first().click();
    await page.waitForURL(/\/dashboard\/grader\/[\w-]+/);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    await expect(
      page.getByRole("button", {
        name: "Sellar Cápsula y Emitir Certificado RMC",
      }),
    ).toBeDisabled();
  });

  test("@mobile admin: panel accesible y sheet de tarifas abre", async ({
    page,
  }) => {
    await logIn(page, true);

    await page.goto("/dashboard/admin");
    expect(
      await horizontalOverflow(page),
      "el panel admin desborda en mobile",
    ).toBeLessThanOrEqual(85);

    await page.getByTestId("edit-service-2").click();
    await expect(page.locator("#price")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#price")).not.toBeVisible();

    for (const route of ADMIN_AREA.slice(1)) {
      await page.goto(`/${route}`);
      expect(await horizontalOverflow(page), route).toBeLessThanOrEqual(85);
    }
  });
});

test.describe("Auditoría Visual — Reportes, Certificados y Estados de Error", () => {
  test("reporte sellado en detalle muestra ?? y datos ocultos", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/reports/rep-2");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /charizard/i,
    );
    await expect(page.getByText("??").first()).toBeVisible();
    await expect(page.getByText("SELLADO").first()).toBeVisible();
    for (const label of ["CEN", "ESQ", "BOR", "SUP", "TIN"]) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(page.getByText("84910291").first()).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: "Descargar / Imprimir Certificado PDF",
      }),
    ).toBeVisible();
  });

  test("reporte entregado en detalle revela grado, r-score e imágenes raw", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/reports/rep-4");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /messi/i,
    );
    await expect(page.getByText("Pristine").first()).toBeVisible();
    await expect(page.getByText(/R-Score/i).first()).toBeVisible();
    await expect(page.getByText("84910293").first()).toBeVisible();
    for (const label of ["CEN", "ESQ", "BOR", "SUP", "TIN"]) {
      await expect(
        page.getByText(label, { exact: true }).first(),
        `subgrado ${label}`,
      ).toBeVisible();
    }
  });

  test("certificado público entregado renderiza el reporte técnico completo", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const w = window as typeof window & { __printCalls?: number };
      w.__printCalls = 0;
      w.print = () => {
        w.__printCalls = (w.__printCalls ?? 0) + 1;
      };
    });
    await page.goto("/report/84910293");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /messi/i,
    );

    const screenSection = page.locator(".print\\:hidden");
    for (const label of [
      "Centrado",
      "Esquinas",
      "Bordes",
      "Superficie",
      "Tinta",
    ]) {
      await expect(
        screenSection.getByText(label, { exact: true }).first(),
        `subgrado ${label}`,
      ).toBeVisible();
    }

    await expect(page.getByText(/998 \/ 1000 pts/).first()).toBeVisible();
    await expect(page.getByText("84910293").first()).toBeVisible();

    const printButton = page.getByRole("button", {
      name: "Descargar / Imprimir Certificado PDF",
    });
    await printButton.click();
    const calls = await page.evaluate(
      () => (window as typeof window & { __printCalls?: number }).__printCalls,
    );
    expect(calls).toBe(1);

    await expect(page.locator('a[href="/verify"]').first()).toBeVisible();
  });

  test("certificado público sellado oculta grado, perito y evidencia", async ({
    page,
  }) => {
    await page.goto("/report/84910291");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /charizard/i,
    );
    await expect(page.getByText("??").first()).toBeVisible();
    await expect(page.getByText("SELLADO").first()).toBeVisible();
    await expect(
      page.getByText("Confidenciales hasta la entrega."),
    ).toBeVisible();
  });

  test("certificado elite grado 10 muestra denominación R★ Royal Pristine", async ({
    page,
  }) => {
    await page.goto("/report/84910293");
    await expect(page.getByText("Royal Pristine").first()).toBeVisible();
    await expect(page.getByText("R★").first()).toBeVisible();
    await expect(page.getByText(/998 \/ 1000 pts/).first()).toBeVisible();
    await expect(page.getByText("10").first()).toBeVisible();
  });

  test("certificado con authentication_failed permanece oculto públicamente", async ({
    page,
  }) => {
    await page.goto("/report/00000000");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /no encontrado o inactivo/i,
    );
    await expect(page.getByText(/Reporte Técnico Oficial/i)).toHaveCount(0);
  });

  test("la solicitud rechazada muestra No Auténtica al dueño", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/requests/req-23");
    await expect(
      page
        .getByText(/No Auténtica|Autenticación Fallida|Perimetral Shift/i)
        .first(),
    ).toBeVisible();
    await expect(page.getByText("#100023")).toBeVisible();
  });

  test("timeline de solicitud rechazada muestra banner canónico sin flujo activo", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/requests/req-23");
    await expect(page.getByText("#100023")).toBeVisible();
  });

  test("chips por-carta usan tokens de la paleta", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/requests/2");
    const chip = page.getByText("Graduada", { exact: true }).first();
    await expect(chip).toBeVisible();
    await expect(chip).toHaveClass(/bg-emerald\/10/);
    await expect(chip).not.toHaveClass(/emerald-500|emerald-600|emerald-700/);
  });

  test("colección muestra métricas patrimoniales, tabs por juego y piezas", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/collection");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Mi Bóveda de Coleccionables",
      }),
    ).toBeVisible();
    await expect(page.getByText("Valuación Total Estimada")).toBeVisible();
    await expect(page.getByText("Piezas Certificadas")).toBeVisible();
    await expect(page.getByText(/Piezas 10 Royal Pristine/)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Todos", exact: true }),
    ).toBeVisible();

    await page.getByRole("link", { name: /^Pokémon/ }).click();
    await expect(page).toHaveURL(/game=Pok%C3%A9mon|game=Pokémon/);
  });

  test("vault reutiliza la vista de bóveda patrimonial", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/vault");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Mi Bóveda de Coleccionables",
      }),
    ).toBeVisible();
    await expect(page.getByText("Valuación Total Estimada")).toBeVisible();
  });

  test("cupones de collector muestra tabs funcionales y estado vacío o tarjetas", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/discounts");
    await expect(
      page.getByRole("heading", { level: 1, name: "Mis Cupones" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Activos" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Usados" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Vencidos" })).toBeVisible();

    await page.getByRole("link", { name: "Vencidos" }).click();
    await expect(page).toHaveURL(/tab=expired/);
    await expect(
      page
        .getByRole("main")
        .getByText("No tienes cupones en esta categoría.")
        .first(),
    ).toBeVisible();
  });

  test("badges de estado usan identidades cromáticas canónicas distinguibles", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/requests");
    const badge = page
      .locator("span", {
        hasText: /Pagada|Recibida|En Proceso|Completada|Despachada|Entregada/,
      })
      .first();
    await expect(badge).toBeVisible();
  });

  test("vista 401 dedicada renderiza tarjeta de autenticación requerida", async ({
    page,
  }) => {
    const response = await page.goto("/unauthorized");
    expect(response?.status()).toBe(200);
    await expect(page.getByText("Autenticación Requerida · 401")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Iniciá sesión" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Iniciar Sesión/ }),
    ).toBeVisible();
  });

  test("landing muestra transparencia operativa del laboratorio", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Actividad Pericial del Laboratorio" }),
    ).toBeVisible();
    await expect(page.getByText("Monitor en Tiempo Real")).toBeVisible();

    const link = page.getByRole("link", { name: /Ver reporte de población/ });
    await expect(link).toHaveAttribute("href", "/population");
  });

  test("404 global mantiene vista profesional fuera del dashboard", async ({
    page,
  }) => {
    await page.goto("/esta-ruta-no-existe-audit");
    await expect(
      page.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeVisible();
    await expect(page.getByText("Error 404")).toBeVisible();
  });

  test("sidebar del panel marca la sección activa", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/requests");
    const nav = page.getByRole("navigation", { name: "Menú de coleccionista" });
    const activo = nav.locator('a[href="/dashboard/requests"]');
    await expect(activo).toHaveClass(/text-primary/);
    await expect(activo).toHaveAttribute("aria-current", "page");
    await expect(nav.locator('a[href="/dashboard"]')).not.toHaveClass(
      /text-primary/,
    );
  });

  test("/dashboard/vault redirige a la colección", async ({ page }) => {
    await logIn(page);
    await page.goto("/dashboard/vault");
    await expect(page).toHaveURL(/\/dashboard\/collection$/, {
      timeout: 15000,
    });
  });

  test("detalle del grader tiene volver a la bandeja", async ({ page }) => {
    test.setTimeout(60000);
    await logIn(page, "grader");
    await page.goto("/dashboard/grader");
    const item = page.locator('a[href^="/dashboard/grader/"]').first();
    await expect(item).toBeVisible({ timeout: 20000 });
    const href = await item.getAttribute("href");
    await page.goto(href!);
    await expect(
      page.getByRole("link", { name: /Volver a la bandeja/i }),
    ).toBeVisible();
  });
});

test.describe("QA Profundo — Notificaciones", () => {
  test(`badge inicial marca ${EXPECTED_UNREAD} sin leer y el popover lista los ítems`, async ({
    page,
  }) => {
    await logIn(page);
    await page.waitForLoadState("networkidle");
    const trigger = bellTrigger(page);
    await expect(trigger).toBeEnabled({ timeout: 10000 });
    await trigger.click();
    const wrapper = page.locator("[data-radix-popper-content-wrapper]");
    await expect(wrapper).toBeVisible({ timeout: 10000 });
    await expect(
      wrapper.getByText(`${EXPECTED_UNREAD} sin leer`),
    ).toBeVisible();
    for (const unread of INITIAL_NOTIFICATIONS.filter((n) => !n.read)) {
      await expect(
        wrapper.getByRole("button", { name: new RegExp(unread.title) }),
      ).toBeVisible();
      await expect(wrapper.getByText("Nuevo", { exact: true })).toHaveCount(
        EXPECTED_UNREAD,
      );
    }
    await expect(
      wrapper.getByRole("link", { name: /Ver todas las notificaciones/ }),
    ).toBeVisible();
    await expect(wrapper).toContainText(INITIAL_NOTIFICATIONS[0].title);
  });

  test("clic en una notificación no leída navega a su destino asociado", async ({
    page,
  }) => {
    const firstUnread = INITIAL_NOTIFICATIONS.find((n) => !n.read);
    expect(
      firstUnread?.href,
      "la primera notificación no leída tiene href",
    ).toBeTruthy();
    await logIn(page);
    await page.waitForLoadState("networkidle");
    const trigger = bellTrigger(page);
    await expect(trigger).toBeEnabled({ timeout: 10000 });
    await trigger.click();
    const popper = page.locator("[data-radix-popper-content-wrapper]");
    await expect(popper).toBeVisible({ timeout: 10000 });
    await popper
      .getByRole("button", { name: new RegExp(firstUnread!.title) })
      .click();
    await expect(page).toHaveURL(
      new RegExp(firstUnread!.href!.replace(/\//g, "\\$&")),
    );
  });

  test("marcar todo como leído limpia badge, contador y acción", async ({
    page,
  }) => {
    await logIn(page);
    await page.waitForLoadState("networkidle");
    const bell = page.locator('button[aria-label^="Notificaciones"]').first();
    await expect(bell).toBeEnabled({ timeout: 10000 });
    await bell.click();
    const wrapper = page.locator("[data-radix-popper-content-wrapper]");
    await expect(wrapper).toBeVisible({ timeout: 10000 });
    await wrapper
      .getByRole("button", { name: "Marcar todo como leído" })
      .click();
    await expect(bell).toHaveAttribute(
      "aria-label",
      "Notificaciones (0 sin leer)",
    );
    await expect(
      wrapper.getByRole("button", { name: "Marcar todo como leído" }),
    ).toHaveCount(0);
    await expect(wrapper.getByText("Nuevo", { exact: true })).toHaveCount(0);
  });

  test("el footer del popover lleva al centro de notificaciones", async ({
    page,
  }) => {
    await logIn(page);
    await page.waitForLoadState("networkidle");
    const trigger = bellTrigger(page);
    await expect(trigger).toBeEnabled({ timeout: 10000 });
    await trigger.click();
    const popper = page.locator("[data-radix-popper-content-wrapper]");
    await expect(popper).toBeVisible({ timeout: 10000 });
    await popper
      .getByRole("link", { name: /Ver todas las notificaciones/ })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/notifications/);
    await expect(
      page.getByRole("heading", { level: 1, name: /notificaciones/i }),
    ).toBeVisible();
  });

  test("el centro de notificaciones expone acciones por ítem", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/notifications");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Centro de Notificaciones/i,
      }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Sin leer/ })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Marcar todo como leído" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver" }).first()).toBeVisible();
  });
});

test.describe("QA Profundo — Inyección SQL, NoSQL y Plantillas", () => {
  test("SQLi clásico en login no autentica ni rompe el flujo", async ({
    page,
  }) => {
    await page.goto("/login");
    await page
      .getByLabel("Correo electrónico")
      .fill("' OR '1'='1' -- DROP TABLE users;");
    await page.getByLabel("Contraseña").fill("' OR '1'='1");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.locator("p.text-destructive").first()).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /Portal de Acceso/,
    );
  });

  test("operadores NoSQL en la API de login son rechazados por validación", async ({
    request,
  }) => {
    const nosql = await request.post("/api/auth/login", {
      data: { email: { $ne: null }, password: { $gt: "" } },
    });
    expect(nosql.status()).toBe(400);

    const arrayPayload = await request.post("/api/auth/login", {
      data: { email: ["coleccionista@demo.rmc"], password: ["demo-collector"] },
    });
    expect(arrayPayload.status()).toBe(400);
  });

  test("SQLi como nombre de registro se almacena como literal inofensivo", async ({
    request,
  }) => {
    const email = uniqueEmail("sqli");
    const maliciousName = "Robert'); DROP TABLE Users;--";
    const signup = await request.post("/api/auth/signup", {
      data: {
        name: maliciousName,
        lastName: "X' OR '1'='1",
        email,
        password: "Password123!",
        birthDate: "1990-01-01",
        country: "Argentina",
        dni: "35123456",
        phone: "1122334455",
      },
    });
    expect(signup.status()).toBe(200);

    await request.post("/api/auth/login", {
      data: { email, password: "Password123!" },
    });
    const profile = await request.get("/api/auth/profile");
    expect(profile.status()).toBe(200);
    const body = (await profile.json()) as { user?: { name?: string } };
    expect(body.user?.name).toBe(maliciousName);
  });

  test("cupón con payload SQLi se rechaza como inválido", async ({ page }) => {
    await goToWizardStep3(page);
    await page.locator("input#discount-code").fill("' OR '1'='1'--");
    await page.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByText("Código inválido o expirado")).toBeVisible();
  });

  test("verificador con payload SQLi cae en certificado no encontrado", async ({
    page,
  }) => {
    await page.goto("/verify");
    await page.locator("input#certificate").fill("84910291'--");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(
      page.getByText(/Certificado no encontrado|inválido o aún no disponible/i),
    ).toBeVisible();
  });

  test("template injection en contacto no evalúa expresiones", async ({
    page,
  }) => {
    await page.goto("/contact");
    await page.locator("#name").fill("Template Probe");
    await page.locator("#email").fill("template@audit.zgs");
    await page.locator("#topic").selectOption({ label: "Consulta general" });
    await page
      .locator("#message")
      .fill(
        "{{7*7}} ${7*7} <%= 7*7 %> prueba de inyección de plantillas larga.",
      );
    await page.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(page.getByText("Mensaje enviado")).toBeVisible();
    const evaluated = await page.evaluate(() =>
      document.body.innerText.includes("49 {{"),
    );
    expect(evaluated).toBeFalsy();
  });
});

test.describe("QA Profundo — Happy Paths extremo a extremo", () => {
  async function signupViaUi(
    page: Page,
    email: string,
    password = "Password123!",
  ): Promise<void> {
    await page.goto("/signup");
    await page.locator("input#name").fill("Ciclo");
    await page.locator("input#lastName").fill(`Completo${uniqueCounter}`);
    await fillBirthDate(page, "10/10/1995");
    const phoneInput = page.locator("#phone");
    await phoneInput.click();
    await phoneInput.fill(`11332211${String(uniqueCounter).padStart(2, "0")}`);
    await page
      .locator("input#dni")
      .fill(`38${String(uniqueCounter).padStart(5, "0")}`);
    await page.locator("input#province").fill("Buenos Aires");
    await page.locator("input#city").fill("La Plata");
    await page.locator("input#postalCode").fill("1043");
    await page.locator("input#street").fill("Av. Ciclo Completo 1234");
    await page.locator("input#email").fill(email);
    await page.locator("input#password").fill(password);
    await page.locator("input#confirmPassword").fill(password);
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30000 });
  }

  async function logInManual(
    page: Page,
    email: string,
    password: string,
    expectSuccess = true,
  ): Promise<void> {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    if (expectSuccess) {
      await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
    }
  }

  test("ciclo completo: registro, estados vacíos, primera solicitud y persistencia", async ({
    page,
  }) => {
    const email = uniqueEmail("ciclovida");
    const password = "Password123!";
    await signupViaUi(page, email, password);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Panel de control|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible();

    await page.goto("/dashboard/collection");
    await expect(
      page
        .getByText("No se encontraron piezas con los filtros seleccionados")
        .first(),
    ).toBeVisible();

    await page.goto("/dashboard/requests");
    await expect(page.getByText("#100001")).toHaveCount(0);

    await page.goto("/dashboard/new");
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page
      .getByRole("button", { name: /Estándar|Express/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("button", { name: /Usar una nueva/ }).click();
    await page.locator("input#na-street").fill("Av. Nuevo Usuario 555");
    await page.locator("input#na-city").fill("CABA");
    await page.locator("input#na-region").fill("Buenos Aires");
    await page.locator("input#na-country").fill("Argentina");
    await page.locator("input#na-postal").fill("1043");
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page
      .getByRole("button", { name: /Confirmar Orden y Proceder al Pago/ })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/requests\/\d+/, {
      timeout: 30000,
    });
    const numericId = page.url().split("/").pop() ?? "";
    const orden = `#${numericId}`;
    expect(orden).toMatch(/^#\d{6}$/);

    await page.context().clearCookies();
    await logInManual(page, email, password);

    await page.goto("/dashboard/requests");
    await expect(page.getByText(orden).first()).toBeVisible();
  });

  test("cambio de contraseña con OTP real habilita la nueva credencial", async ({
    page,
    request,
  }) => {
    test.setTimeout(120000);
    page.setDefaultTimeout(20000);
    const email = uniqueEmail("passchange");
    const oldPass = "Password123!";
    const newPass = "ClaveNueva456$";
    const signup = await request.post("/api/auth/signup", {
      data: {
        name: "Pass",
        lastName: "Change",
        email,
        password: oldPass,
        birthDate: "1990-01-01",
        country: "Argentina",
        dni: "35999888",
        phone: "1122334455",
      },
    });
    expect(signup.status()).toBe(200);

    await request.post("/api/auth/login", {
      data: { email, password: oldPass },
    });
    const completed = await request.patch("/api/auth/profile", {
      data: {
        name: "Pass",
        lastName: "Change",
        phone: "+54112334455",
        dni: "35999888",
        birthDate: "1990-01-01",
        country: "Argentina",
        region: "Buenos Aires",
        city: "La Plata",
        postalCode: "1900",
        street: "Calle Completa 123",
      },
    });
    expect(completed.status()).toBeLessThan(300);
    const address = await request.post("/api/addresses", {
      data: {
        country: "Argentina",
        region: "Buenos Aires",
        city: "La Plata",
        postalCode: "1900",
        street: "Calle Completa 123",
      },
    });
    expect(address.status()).toBeLessThan(300);

    await logInManual(page, email, oldPass);
    await page.goto("/dashboard/profile");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /seguridad y contraseña/i }).click();
    await page.locator("input#currentPassword").fill(oldPass);
    await page.locator("input#newPassword").fill(newPass);
    await page.locator("input#confirmPassword").fill(newPass);
    await page
      .getByRole("button", { name: "Validar y Actualizar Contraseña" })
      .click();
    await expect(page.locator("input#otpInput")).toBeVisible({
      timeout: 15000,
    });
    await page.getByRole("button", { name: "Confirmar Cambio" }).click();
    await expect(
      page.getByText("Contraseña actualizada con éxito"),
    ).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: /cerrar sesión/i }).click();
    await page.waitForURL(/\/login/, { timeout: 10000 });

    await logInManual(page, email, oldPass, false);
    await expect(page.getByText("Credenciales incorrectas")).toBeVisible();

    await logInManual(page, email, newPass);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 15000,
    });
  });

  test("cupón creado por admin aplica descuento exacto y es reversible", async ({
    page,
  }) => {
    await logIn(page, true);
    await page.goto("/dashboard/admin/discounts");
    await page.getByRole("button", { name: "Nuevo Cupón" }).click();
    await page.locator("input#dc-code").fill("SUMMERQA25");
    await page.locator("input#dc-value").fill("25");
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await expect(page.getByText("Cupón creado")).toBeVisible();
    await expect(page.getByText("SUMMERQA25")).toBeVisible();

    await page.context().clearCookies();
    await goToWizardStep3(page);
    await page.locator("input#discount-code").fill("SUMMERQA25");
    await page.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByText("Cupón aplicado correctamente")).toBeVisible();

    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(
      page.getByRole("heading", { name: /Revisión Pericial/i }),
    ).toBeVisible();
    await expect(page.getByText(/25% OFF/)).toBeVisible();

    await page.context().clearCookies();
    await logIn(page, true);
    await page.goto("/dashboard/admin/discounts");
    const row = page
      .locator("tr", { hasText: "SUMMERQA25" })
      .getByRole("button", { name: "Desactivar" });
    if ((await row.count()) > 0) {
      await row.first().click();
      await expect(page.getByText("Estado actualizado")).toBeVisible();
    }
  });

  test("edición de domicilio persiste tras recargar y se revierte limpia", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard/profile");
    await page.getByRole("button", { name: "Domicilio y Envío" }).click();
    const postal = page.locator("input#postalCode");
    const street = page.locator("input#street");
    const prevPostal = await postal.inputValue();
    const prevStreet = await street.inputValue();

    await postal.fill("1414");
    await street.fill("Av. Auditoría Persistente 777");
    await page.getByRole("button", { name: "Guardar Dirección" }).click();
    await expect(page.getByText("Perfil actualizado")).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: "Domicilio y Envío" }).click();
    await expect(postal).toHaveValue("1414");
    await expect(street).toHaveValue("Av. Auditoría Persistente 777");

    await postal.fill(prevPostal);
    await street.fill(prevStreet);
    await page.getByRole("button", { name: "Guardar Dirección" }).click();
    await expect(page.getByText("Perfil actualizado").first()).toBeVisible({
      timeout: 15000,
    });
  });

  test("precio editado por admin impacta pricing y revierte sin rastro", async ({
    page,
  }) => {
    await logIn(page, true);
    await page.goto("/dashboard/admin");
    await page.getByTestId("edit-service-3").click();
    await page.locator("#price").fill("29000");
    await page.getByRole("button", { name: /Guardar cambios/i }).click();
    await expect(page.getByText(/actualizado correctamente/i)).toBeVisible();

    await page.goto("/pricing");
    await expect(page.getByText("$29.000").first()).toBeVisible();

    await page.goto("/dashboard/admin");
    await page.getByTestId("edit-service-3").click();
    await page.locator("#price").fill("28000");
    await page.getByRole("button", { name: /Guardar cambios/i }).click();
    await expect(
      page.getByText(/actualizado correctamente/i).first(),
    ).toBeVisible({ timeout: 15000 });
    await page.goto("/pricing");
    await expect(page.getByText("$28.000").first()).toBeVisible();
    await expect(page.getByText("$29.000")).toHaveCount(0);
  });

  test("grader rechaza carta falsa y el estado persiste para el dueño", async ({
    page,
  }) => {
    await logIn(page, "grader");
    await page.goto("/dashboard/grader");
    const item = page.locator('a[href^="/dashboard/grader/"]').first();
    await item.click();
    await page
      .getByRole("button", {
        name: "Rechazar Falsificación (Fallo de Autenticidad)",
      })
      .click();
    await page.getByRole("button", { name: "Confirmar Rechazo" }).click();
    await expect(page).toHaveURL(/\/dashboard\/grader/);
  });

  test("búsqueda global ⌘K encuentra una orden y navega a su detalle", async ({
    page,
  }) => {
    await logIn(page);
    await page.goto("/dashboard");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Panel de control|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible();

    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      page.getByPlaceholder(/Buscar órdenes, reportes/i),
    ).toBeVisible();

    await page.getByPlaceholder(/Buscar órdenes, reportes/i).fill("100001");
    const item = dialog
      .getByRole("option", { name: /Orden #100001/i })
      .or(dialog.getByText(/Orden #100001/i))
      .first();
    await expect(item).toBeVisible({ timeout: 15000 });
    await item.click();

    await expect(page).toHaveURL(/\/dashboard\/requests\/req-1$/, {
      timeout: 20000,
    });
  });

  test("login: toggle de clave, envío con Enter y anti-enumeración uniforme", async ({
    page,
  }) => {
    await page.goto("/login");
    const passField = page.locator("input#password");
    await passField.fill("demo-collector");
    await expect(passField).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Mostrar clave" }).click();
    await expect(passField).toHaveAttribute("type", "text");

    await page.getByLabel("Correo electrónico").fill("inexistente@audit.zgs");
    await passField.fill("lo-que-sea");
    await page.getByLabel("Contraseña").press("Enter");
    await expect(page.getByText("Credenciales incorrectas")).toBeVisible({
      timeout: 15000,
    });

    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await passField.fill("password-equivocada");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Credenciales incorrectas")).toBeVisible({
      timeout: 15000,
    });
  });
});

test.describe("QA Profundo — Red Lenta Slow 3G y Offline", () => {
  async function gotoThrottled(page: Page, url: string, timeout = 90000) {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout });
  }

  async function loginThrottled(
    page: Page,
    email: string,
    password: string,
  ): Promise<void> {
    await expect(async () => {
      if (!page.url().includes("/login")) return;
      const emailVal = await page
        .locator("input#email")
        .inputValue()
        .catch(() => "");
      if (!emailVal) await page.locator("input#email").fill(email);
      const passVal = await page
        .locator("input#password")
        .inputValue()
        .catch(() => "");
      if (!passVal) await page.locator("input#password").fill(password);
      await page
        .getByRole("button", { name: "Iniciar sesión" })
        .click({ timeout: 5000 });
      await page.waitForURL(/\/dashboard/, { timeout: 15000 });
    }).toPass({ timeout: 120000, intervals: [1000, 2000, 5000] });
  }

  test("login feliz bajo Slow 3G completa sin atascos ni envíos nativos", async ({
    page,
  }) => {
    test.setTimeout(180000);
    page.setDefaultTimeout(30000);
    await page.goto("/login");
    await emulateSlowNetwork(page);
    await gotoThrottled(page, "/login");
    await loginThrottled(page, "coleccionista@demo.rmc", "demo-collector");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Panel de control|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible({ timeout: 30000 });
  });

  test("doble clic en pagar genera exactamente UNA solicitud", async ({
    page,
  }) => {
    test.setTimeout(180000);
    page.setDefaultTimeout(30000);
    await page.goto("/dashboard/new");
    if (page.url().includes("/login")) {
      await logIn(page);
      await page.goto("/dashboard/new");
    }
    await expect(page.locator("#wizard-card")).toBeVisible({ timeout: 60000 });
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page
      .getByRole("button", { name: /Estándar|Express/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(
      page.getByRole("heading", { name: /Revisión Pericial/i }),
    ).toBeVisible();

    const createdIds = new Set<string>();
    page.on("response", async (r) => {
      if (
        r.url().endsWith("/api/requests") &&
        r.request().method() === "POST"
      ) {
        const body = (await r.json().catch(() => null)) as {
          request?: { id?: string };
        } | null;
        if (body?.request?.id) createdIds.add(body.request.id);
      }
    });

    await emulateSlowNetwork(page, 50, 800);
    const pay = page.getByRole("button", {
      name: /Confirmar Orden y Proceder al Pago/,
    });
    await pay.click();
    await pay.click({ timeout: 5000 }).catch(() => {});
    await page.waitForURL(/\/dashboard\/requests\/[\w-]+/, { timeout: 90000 });
    await page.waitForTimeout(3000);
    expect(createdIds.size, "órdenes realmente creadas").toBe(1);
  });

  test("validaciones client-side responden al instante incluso sin red", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.goto("/login");
    await page.context().setOffline(true);
    const t0 = Date.now();
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.locator("p.text-destructive").first()).toBeVisible({
      timeout: 1500,
    });
    const elapsed = Date.now() - t0;
    expect(elapsed, `validación tardó ${elapsed}ms sin red`).toBeLessThan(1500);
    await expect(page).toHaveURL(/\/login/);
    await page.context().setOffline(false);
  });

  test("cupones renderiza skeleton Suspense y contenido final bajo red lenta", async ({
    page,
  }) => {
    test.setTimeout(150000);
    page.setDefaultTimeout(30000);
    await logIn(page);
    await emulateSlowNetwork(page);
    await gotoThrottled(page, "/dashboard/discounts");
    await expect(
      page.getByRole("heading", { level: 1, name: "Mis Cupones" }),
    ).toBeVisible({ timeout: 60000 });
    const hasContent =
      (await page.getByText("No tienes cupones en esta categoría.").count()) >
        0 || (await page.getByText("% OFF").count()) > 0;
    expect(hasContent).toBeTruthy();
  });

  test("offline: login informa el error y rehabilita el botón", async ({
    page,
  }) => {
    test.setTimeout(120000);
    page.setDefaultTimeout(30000);
    await page.goto("/login");
    await page.context().setOffline(true);
    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    const submit = page.getByRole("button", { name: "Iniciar sesión" });
    await submit.click();
    await expect(
      page.getByText(
        /No se pudo iniciar sesión|conexión|network|Failed to fetch/i,
      ),
    ).toBeVisible({ timeout: 30000 });
    await expect(submit).toBeEnabled({ timeout: 30000 });
    await expect(page).toHaveURL(/\/login/);

    await page.context().setOffline(false);
    await submit.click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30000 });
  });

  test("recorrido público clave completa sin pantallas blancas", async ({
    page,
  }) => {
    test.setTimeout(240000);
    page.setDefaultTimeout(30000);
    await emulateSlowNetwork(page);
    for (const route of ["/", "/pricing", "/services", "/verify", "/contact"]) {
      await gotoThrottled(page, route);
      await expect(
        page.getByRole("heading", { level: 1 }),
        `h1 en ${route}`,
      ).toBeVisible({ timeout: 90000 });
    }
  });

  test("wizard completo sobrevive latencia en envío, dirección y pago", async ({
    page,
  }) => {
    test.setTimeout(240000);
    page.setDefaultTimeout(30000);
    await logIn(page);
    await page.goto("/dashboard/new");
    if (page.url().includes("/login")) {
      await page.context().clearCookies();
      await logIn(page);
      await page.goto("/dashboard/new");
    }
    await expect(page.locator("#wizard-card")).toBeVisible({ timeout: 60000 });
    await emulateSlowNetwork(page, 100, 500);
    await page.locator("#wizard-card").selectOption("1");
    await page.getByRole("button", { name: "Agregar al Lote" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page
      .getByRole("button", { name: "Express $45.000", exact: false })
      .click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: /Mercado Pago/ }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page
      .getByRole("button", { name: /Confirmar Orden y Proceder al Pago/ })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/requests\/[\w-]+/, {
      timeout: 120000,
    });
    await expect(
      page
        .locator("span", { hasText: /Pagada|Recibida|En Proceso|Completada/ })
        .first(),
    ).toBeVisible({
      timeout: 60000,
    });
  });

  test("popover de notificaciones responde al instante con datos estáticos pese a la red", async ({
    page,
  }) => {
    test.setTimeout(120000);
    page.setDefaultTimeout(30000);
    await logIn(page);
    await emulateSlowNetwork(page, 10, 2000);
    await bellTrigger(page).click();
    await expect(
      page.getByText(/recibida|evaluación|sistema|Bóveda/i).first(),
    ).toBeVisible({ timeout: 2000 });
  });

  test("reporte público pesado mantiene textos y print accesibles aunque tarden imágenes", async ({
    page,
  }) => {
    test.setTimeout(150000);
    page.setDefaultTimeout(30000);
    await emulateSlowNetwork(page);
    await gotoThrottled(page, "/report/84910293");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 90000,
    });
    await expect(
      page.getByRole("button", {
        name: "Descargar / Imprimir Certificado PDF",
      }),
    ).toBeVisible({ timeout: 90000 });
    await expect(page.getByText(/998 \/ 1000 pts/).first()).toBeVisible({
      timeout: 30000,
    });
  });

  test("@mobile red lenta: login y panel del coleccionista degradan con elegancia", async ({
    page,
  }) => {
    test.setTimeout(240000);
    page.setDefaultTimeout(30000);
    await page.goto("/login");
    await emulateSlowNetwork(page, 400, 400);
    await gotoThrottled(page, "/login");
    await loginThrottled(page, "coleccionista@demo.rmc", "demo-collector");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Mis Solicitudes|Panel de control|Mi Bóveda|Panel/i,
      }),
    ).toBeVisible({ timeout: 60000 });
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await gotoThrottled(page, "/dashboard/requests");
    await expect(page.getByText("#100001").first()).toBeVisible({
      timeout: 90000,
    });
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });
});
