// Start `npm run build && npm start` first. Requires Chrome on this computer.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:3000");
  const calculate = page.getByRole("button", { name: "Calculate my savings" });
  await calculate.waitFor();
  await page.screenshot({
    path: "public/screenshots/desktop.png",
    fullPage: true,
  });
  await calculate.click();
  await page.locator("#results").waitFor();
  await page
    .locator("#results")
    .screenshot({ path: "public/screenshots/results.png" });
  let audit = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(
    audit.violations.map((v) => ({
      id: v.id,
      targets: v.nodes.map((n) => n.target),
    })),
    [],
    "Desktop accessibility violations",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await calculate.waitFor();
  await page.screenshot({
    path: "public/screenshots/mobile.png",
    fullPage: true,
  });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    true,
    "Mobile overflow",
  );
  await page.getByLabel("Requests / month").fill("12345");
  await page.reload();
  assert.equal(
    await page.getByLabel("Requests / month").inputValue(),
    "12345",
    "Reload persistence",
  );
  await page.getByRole("button", { name: "Add another workload" }).click();
  await page.getByRole("button", { name: "Remove workload 2" }).click();
  await calculate.click();
  audit = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(
    audit.violations.map((v) => ({
      id: v.id,
      targets: v.nodes.map((n) => n.target),
    })),
    [],
    "Mobile accessibility violations",
  );
  // Mock only the disabled-service response; this check never spends API credits.
  await page.route("**/api/intake", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        error: "AI intake is turned off. Please fill in the manual form below.",
      }),
    }),
  );
  await page
    .getByLabel("Describe your workload")
    .fill("We use Claude for support chats.");
  await page.getByRole("button", { name: "Fill form with AI" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "AI intake is turned off" })
    .waitFor();
  await page.getByRole("button", { name: "Clear saved form" }).click();
  console.log(
    "PASS: desktop/mobile calculation, reload persistence, add/remove, fallback UI, no mobile overflow, axe accessibility.",
  );
} finally {
  await browser.close();
}
