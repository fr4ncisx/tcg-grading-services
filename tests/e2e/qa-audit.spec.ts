import { test } from "@playwright/test";
import { resolve } from "path";

const outDir = process.env.OUT_DIR || "./";

test.describe("QA UI Audit", () => {
  test("Capture screenshots", async ({ page, context }) => {
    const baseUrl = "http://localhost:3000";
    test.setTimeout(120000); // 2 minutos

    console.log("Capturing Public Home...");
    await page.goto(`${baseUrl}/`);
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: resolve(outDir, "audit_home.png"),
      fullPage: true,
    });

    console.log("Capturing 404...");
    await page.goto(`${baseUrl}/this-page-does-not-exist`);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: resolve(outDir, "audit_404.png") });

    console.log("Capturing 401...");
    await page.goto(`${baseUrl}/dashboard`);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: resolve(outDir, "audit_401.png") });

    console.log("Logging in as collector...");
    await page.goto(`${baseUrl}/login`);
    await page.fill('input[type="email"]', "coleccionista@demo.rmc");
    await page.fill('input[type="password"]', "demo-collector");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/dashboard");

    console.log("Capturing Collector Dashboard...");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: resolve(outDir, "audit_collector_dashboard.png"),
      fullPage: true,
    });

    console.log("Capturing 403 Forbidden...");
    await page.goto(`${baseUrl}/dashboard/admin`);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: resolve(outDir, "audit_403.png") });

    console.log("Logging in as admin...");
    await context.clearCookies();
    await page.goto(`${baseUrl}/login`);
    await page.fill('input[type="email"]', "admin@demo.rmc");
    await page.fill('input[type="password"]', "demo-admin");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/dashboard");

    console.log("Capturing Admin Dashboard...");
    await page.goto(`${baseUrl}/dashboard/admin`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: resolve(outDir, "audit_admin_dashboard.png"),
      fullPage: true,
    });

    console.log("Capturing Report with neutral badge...");
    await page.goto(`${baseUrl}/report/84910293`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: resolve(outDir, "audit_report_neutral.png"),
      fullPage: true,
    });

    console.log("Logging in as grader...");
    await context.clearCookies();
    await page.goto(`${baseUrl}/login`);
    await page.fill('input[type="email"]', "grader@demo.rmc");
    await page.fill('input[type="password"]', "demo-grader");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/dashboard");

    console.log("Capturing Grader Dashboard...");
    await page.goto(`${baseUrl}/dashboard/grader`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: resolve(outDir, "audit_grader_dashboard.png"),
      fullPage: true,
    });
  });
});
