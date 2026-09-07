import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

test.describe("Responsive (movil 390px): sin desbordamiento horizontal", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  const publicRoutes = [
    "/",
    "/pricing",
    "/services",
    "/verify",
    "/population",
    "/contact",
    "/report/84910293",
    "/privacy-policy",
    "/terms",
    "/grading-policy",
    "/refunds",
    "/login",
    "/signup",
  ];

  for (const route of publicRoutes) {
    test(`publica ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });
  }

  test("dashboard resumen", async ({ page }) => {
    await logIn(page);
    for (const route of [
      "/dashboard",
      "/dashboard/requests",
      "/dashboard/requests/1",
      "/dashboard/new",
      "/dashboard/reports",
      "/dashboard/reports/1",
    ]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, route).toBeLessThanOrEqual(0);
    }
  });
});
