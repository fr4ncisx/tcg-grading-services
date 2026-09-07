import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";
import path from "path";

test.describe.serial("Laboratorio de Evaluación (Grader Lab)", () => {
  const testImagePath = path.join(
    __dirname,
    "../../public/cards/charizard-ex-front.webp",
  );

  test.beforeEach(async ({ page }) => {
    await logIn(page, "grader");
    await page.goto("/dashboard/grader");
    await page.locator('a[href^="/dashboard/grader/"]').first().click();
    await expect(page).toHaveURL(/\/dashboard\/grader\/\d+/);
  });

  test("intento de envío con formulario incompleto bloquea la acción", async ({
    page,
  }) => {
    const emitirBtn = page.getByRole("button", {
      name: "Sellar Cápsula y Emitir Certificado RMC",
    });

    await expect(emitirBtn).toBeDisabled();

    await page.locator("textarea").fill("Carta en muy buenas condiciones.");
    await expect(emitirBtn).toBeDisabled();
  });

  test("canvas interactivo de imperfecciones agrega marcadores", async ({
    page,
  }) => {
    const canvas = page.locator(".cursor-crosshair");

    await canvas.click({ position: { x: 50, y: 50 } });

    await page
      .getByPlaceholder("Título del defecto", { exact: false })
      .fill("Raya");
    await page
      .getByPlaceholder("Descripción pericial", { exact: false })
      .fill("Raya en el centro");
    await page.getByRole("button", { name: "Guardar Marcador" }).click();

    await expect(page.getByText("#1", { exact: true })).toBeVisible();
    await expect(page.getByText("Raya", { exact: true }).first()).toBeVisible();

    const removeBtn = page
      .getByRole("button")
      .filter({ has: page.locator("svg.lucide-x") })
      .last();
    await removeBtn.click();

    await expect(page.getByText("#1", { exact: true })).not.toBeVisible();
  });

  test("marcar carta como falsa/alterada rechaza la solicitud", async ({
    page,
  }) => {
    const rechazarBtn = page.getByRole("button", {
      name: "Rechazar Falsificación (Fallo de Autenticidad)",
    });
    await rechazarBtn.click();
    const alertAceptarBtn = page.getByRole("button", {
      name: "Confirmar Rechazo",
    });
    await alertAceptarBtn.click();

    await expect(page).toHaveURL(/\/dashboard\/grader/);
  });

  test("carga completa de evidencia y emisión de certificado exitosa", async ({
    page,
  }) => {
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

    const centeringInput = page.getByLabel("Centrado");
    await centeringInput.fill("9.5");

    await page
      .locator("textarea")
      .fill(
        "Evaluación completa. Centrado levemente desviado, pero en excelentes condiciones generales.",
      );

    const emitirBtn = page.getByRole("button", {
      name: "Sellar Cápsula y Emitir Certificado RMC",
    });
    await expect(emitirBtn).toBeEnabled();

    await emitirBtn.click();
    await expect(page).toHaveURL(/\/dashboard\/grader/);
  });
});
