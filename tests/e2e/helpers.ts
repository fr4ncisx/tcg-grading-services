import { expect, type Page } from "@playwright/test";

export async function logIn(
  page: Page,
  roleOrAdmin: boolean | "collector" | "admin" | "grader" = false,
) {
  await page.goto("/login");

  let role: "collector" | "admin" | "grader" = "collector";
  if (roleOrAdmin === true) role = "admin";
  else if (typeof roleOrAdmin === "string") role = roleOrAdmin;

  const emails = {
    collector: "coleccionista@demo.rmc",
    admin: "admin@demo.rmc",
    grader: "grader@demo.rmc",
  };
  const passwords = {
    collector: "demo-collector",
    admin: "demo-admin",
    grader: "demo-grader",
  };

  await page.getByLabel("Correo electrónico").fill(emails[role]);
  await page.getByLabel("Contraseña").fill(passwords[role]);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });
  await page.waitForLoadState("networkidle");
}

export async function fillBirthDate(
  page: Page,
  date: { day?: string; month?: string; year?: string } | string,
  prefix = "birthDate",
) {
  let d = "15";
  let m = "05";
  let y = "1995";
  if (typeof date === "string") {
    if (date.includes("/")) {
      const parts = date.split("/");
      d = parts[0].padStart(2, "0");
      m = parts[1].padStart(2, "0");
      y = parts[2];
    } else if (date.includes("-")) {
      const parts = date.split("-");
      y = parts[0];
      m = parts[1].padStart(2, "0");
      d = parts[2].padStart(2, "0");
    }
  } else {
    if (date.day) d = date.day.padStart(2, "0");
    if (date.month) m = date.month.padStart(2, "0");
    if (date.year) y = date.year;
  }
  await page.locator(`#${prefix}-day`).selectOption(d);
  await page.locator(`#${prefix}-month`).selectOption(m);
  await page.locator(`#${prefix}-year`).selectOption(y);
}
