import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Security, Access Control & Error Pages", () => {
  test("403 Forbidden: coleccionista no puede acceder al panel de administración", async ({
    page,
  }) => {
    // Iniciar sesión con coleccionista estándar
    await logIn(page);

    // Intentar acceder a la ruta de administración (/dashboard/admin)
    await page.goto("/dashboard/admin");

    // Debe renderizar la vista de 403 Forbidden
    await expect(
      page.getByRole("heading", { name: "Zona Restringida" }),
    ).toBeVisible();
    await expect(page.getByText("Acceso Denegado · 403")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /volver al panel/i }),
    ).toBeVisible();
  });

  test("403 Forbidden: coleccionista no puede acceder al laboratorio de graduación", async ({
    page,
  }) => {
    // Iniciar sesión con coleccionista estándar
    await logIn(page);

    // Intentar acceder a la ruta de graduador (/dashboard/grader)
    await page.goto("/dashboard/grader");

    // Debe renderizar la vista de 403 Forbidden
    await expect(
      page.getByRole("heading", { name: "Zona Restringida" }),
    ).toBeVisible();
    await expect(page.getByText("Acceso Denegado · 403")).toBeVisible();
  });

  test("404 Not Found: ruta inexistente muestra vista 404 profesional ZGS", async ({
    page,
  }) => {
    await page.goto("/esta-ruta-no-existe-en-el-sistema-zgs");

    await expect(
      page.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeVisible();
    await expect(page.getByText("Error 404")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /ir al panel/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /volver al inicio/i }),
    ).toBeVisible();
  });

  test("seguridad: mitigación de Open Redirect contra URLs externas maliciosas", async ({
    page,
  }) => {
    await page.goto(
      "/login?next=https://sitio-malicioso-externo.example/phishing",
    );

    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    await page.waitForURL(/\/dashboard/);
    expect(page.url()).not.toContain("sitio-malicioso-externo");
  });

  test("seguridad: mitigación de Open Redirect con protocolo relativo (//evil.com)", async ({
    page,
  }) => {
    await page.goto("/login?next=//sitio-atacante.example");

    await page.getByLabel("Correo electrónico").fill("coleccionista@demo.rmc");
    await page.getByLabel("Contraseña").fill("demo-collector");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    await page.waitForURL(/\/dashboard/);
    expect(page.url()).not.toContain("sitio-atacante");
  });

  test("seguridad: manipulación de cookie/falsificación de rol (tampering) es rechazada de inmediato", async ({
    page,
    context,
  }) => {
    // Inyectar cookie con rol admin pero firma HMAC falsa
    const fakeAdminPayload = Buffer.from(
      JSON.stringify({
        uid: 1,
        email: "coleccionista@demo.rmc",
        name: "Hacker",
        lastName: "Admin",
        role: "admin",
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    ).toString("base64url");

    const forgedCookie = `${fakeAdminPayload}.firma-falsa-invalida-1234567890abcdef`;

    await context.addCookies([
      {
        name: "zgs_sesion",
        value: forgedCookie,
        domain: "localhost",
        path: "/",
      },
    ]);

    // Intentar acceder al dashboard con la cookie manipulada
    await page.goto("/dashboard/admin");

    // El DAL detecta la firma rota y redirige obligatoriamente a /login
    await expect(page).toHaveURL(/\/login/);
  });

  test("seguridad: API rechaza registro de menores de edad (< 18 años)", async ({
    request,
  }) => {
    const res = await request.post("/api/auth/signup", {
      data: {
        name: "Menor",
        lastName: "DeEdad",
        email: `menor-${Date.now()}@demo.rmc`,
        password: "Password123!",
        birthDate: "2015-05-10", // 11 años
        country: "Argentina",
        dni: "45123456",
        phone: "1122334455",
      },
    });

    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toContain("Debes ser mayor de 18 años");
  });

  test("seguridad: intento de escalación de privilegios en Signup asigna rol collector", async ({
    request,
  }) => {
    const timestamp = Date.now();
    const res = await request.post("/api/auth/signup", {
      data: {
        name: "Attacker",
        lastName: "Attempt",
        email: `privilege-${timestamp}@demo.rmc`,
        password: "Password123!",
        birthDate: "1990-01-01",
        country: "Argentina",
        dni: "35123456",
        phone: "1122334455",
        role: "admin", // Intento de inyección de privilegio
      },
    });

    expect(res.status()).toBe(200);
    const body = await res.json();
    // El servidor ignora el campo role del cliente y asigna estrictamente "collector"
    expect(body.user.role).toBe("collector");
  });

  test("seguridad: API rechaza payloads corruptos, no-JSON o campos con formato inválido", async ({
    request,
  }) => {
    // 1. JSON inválido
    const res1 = await request.post("/api/auth/login", {
      headers: { "Content-Type": "application/json" },
      data: "esto-no-es-un-json-valido{{{",
    });
    expect(res1.status()).toBe(400);

    // 2. Email malformado en Login
    const res2 = await request.post("/api/auth/login", {
      data: {
        email: "email-invalido-sin-arroba",
        password: "password123",
      },
    });
    expect(res2.status()).toBe(400);

    // 3. Password demasiado corta en Registro
    const res3 = await request.post("/api/auth/signup", {
      data: {
        name: "Test",
        lastName: "ShortPass",
        email: `shortpass-${Date.now()}@demo.rmc`,
        password: "123", // menos de 8 caracteres
      },
    });
    expect(res3.status()).toBe(400);
  });
});
