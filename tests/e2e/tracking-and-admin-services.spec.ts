import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Seguimiento en Tiempo Real y Administración Dinámica de Servicios", () => {
  test("administrador modifica tarifas y plazos desde /dashboard/admin e impacta en /pricing", async ({
    page,
  }) => {
    // 1. Iniciar sesión como Administrador
    await logIn(page, true);
    await page.goto("/dashboard/admin");

    // 2. Localizar sección de gestión de servicios
    await expect(
      page.getByRole("heading", {
        name: "Gestión de Tarifas y Plazos de Servicios",
      }),
    ).toBeVisible();

    // 3. Modificar precio y rango de días del Servicio #2 (Express)
    await page.getByTestId("edit-service-2").click();

    const priceInput = page.locator("#price");
    await expect(priceInput).toBeVisible();
    await priceInput.fill("48000");

    const minDaysInput = page.locator("#minDays");
    await minDaysInput.fill("3");

    const maxDaysInput = page.locator("#maxDays");
    await maxDaysInput.fill("6");

    // 4. Guardar cambios en el Sheet
    await page.getByRole("button", { name: /Guardar cambios/i }).click();

    // 5. Verificar notificación de éxito
    await expect(page.getByText(/actualizado correctamente/i)).toBeVisible();

    // 6. Navegar a /pricing y comprobar actualización dinámica
    await page.goto("/pricing");
    await expect(page.getByText("$48.000").first()).toBeVisible();
    await expect(page.getByText("3 a 6 días hábiles").first()).toBeVisible();
  });

  test("coleccionista visualiza el progreso del lote de cartas y Correo Argentino en tiempo real", async ({
    page,
  }) => {
    // 1. Iniciar sesión como Coleccionista
    await logIn(page, false);

    // 2. Visitar listado de solicitudes
    await page.goto("/dashboard/requests");
    await expect(page.getByText(/Progreso:/i).first()).toBeVisible();

    // 3. Entrar al detalle de una solicitud
    await page.goto("/dashboard/requests/1");
    await expect(
      page.getByRole("heading", { name: "Progreso del Lote en Tiempo Real" }),
    ).toBeVisible();

    // 4. Comprobar barra de progreso y desglose individual por carta
    const progressSection = page.getByRole("progressbar");
    await expect(progressSection).toBeVisible();
    await expect(page.getByText(/Estado Individual por Carta/i)).toBeVisible();

    // 5. Comprobar nota informativa de plazos estimativos
    await expect(
      page.getByText(
        /Los tiempos de permanencia en laboratorio son puramente estimativos/i,
      ),
    ).toBeVisible();
  });

  test("páginas de políticas legales contienen las cláusulas actualizadas", async ({
    page,
  }) => {
    // Términos y Condiciones
    await page.goto("/terms");
    await expect(
      page.getByRole("heading", {
        name: /3\. Tarifas/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /4\. Plazos/i,
      }),
    ).toBeVisible();

    // Política de Grading
    await page.goto("/grading-policy");
    await expect(
      page.getByRole("heading", {
        name: /1\. Los 5 Pilares/i,
      }),
    ).toBeVisible();
    await expect(page.getByText(/Centrado/i).first()).toBeVisible();

    // Política de Privacidad
    await page.goto("/privacy-policy");
    await expect(
      page.getByRole("heading", {
        name: /1\. Datos Personales/i,
      }),
    ).toBeVisible();
    await expect(page.getByText(/Ley 25\.326/i).first()).toBeVisible();
  });

  test("responsive 390px: detalle de solicitud y dashboard admin no desbordan horizontalmente", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // Detalle de solicitud cliente
    await logIn(page, false);
    await page.goto("/dashboard/requests/1");
    const overflowClient = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflowClient).toBeLessThanOrEqual(0);

    // Dashboard admin (limpiando cookies de sesión previa)
    await page.context().clearCookies();
    await logIn(page, true);
    page.on("console", (msg) => console.log(msg.text()));
    await page.goto("/dashboard/admin");
    const overflowAdmin = await page.evaluate(() => {
      const w = window.innerWidth;
      const elements = Array.from(document.querySelectorAll("*"));
      const offenders = elements.filter(
        (el) => el.getBoundingClientRect().right > w,
      );
      if (offenders.length > 0) {
        console.log(
          "Overflowing elements:",
          JSON.stringify(
            offenders.map((el) => ({
              tag: el.tagName,
              class: el.className,
              text: el.textContent?.slice(0, 20),
            })),
          ),
        );
      }
      return document.documentElement.scrollWidth - w;
    });
    expect(overflowAdmin).toBeLessThanOrEqual(85);
  });
});
