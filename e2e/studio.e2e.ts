import { test, expect } from "@playwright/test";
test.skip(!process.env.EXAMRADAR_CLOUD_TEST, "Requires cloud build");
test("Paper Studio starts public and gates study routes including stale local sessions", async ({
  page,
}, info) => {
  if (!process.env.EXAMRADAR_TEST_URL)
    await page.route("**/auth/v1/settings", (r) =>
      r.fulfill({ json: { external: { google: true } } }),
    );
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Know what",
  );
  await page.screenshot({ path: info.outputPath("landing.png") });
  await page.setViewportSize({ width: 375, height: 810 });
  await page.screenshot({ path: info.outputPath("mobile.png") });
  await page.getByRole("link", { name: /Sprint planner/ }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText("Continue on this device")).toHaveCount(0);
  await expect(page.getByText("Explore sample papers")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("login.png") });
  for (const path of [
    "demo",
    "device",
    "papers",
    "syllabus",
    "analyze",
    "analytics",
    "reports",
    "questions",
    "cheatsheet",
    "settings",
    "dashboard",
  ]) {
    await page.evaluate(() => sessionStorage.setItem("er-mode", "demo"));
    await page.goto("/" + path, { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator(".workspace")).toHaveCount(0);
  }
});
test("sign in returns to the selected tool", async ({ page }, info) => {
  const user = {
    id: "11111111-1111-4111-8111-111111111111",
    email: "fixture@example.invalid",
    aud: "authenticated",
    app_metadata: {},
    user_metadata: {},
  };
  await page.route("**/auth/v1/token**", (r) =>
    r.fulfill({
      json: {
        user,
        access_token: "fixture",
        token_type: "bearer",
        refresh_token: "fixture",
        expires_in: 3600,
      },
    }),
  );
  await page.route("**/auth/v1/user**", (r) => r.fulfill({ json: user }));
  await page.route("**/rest/v1/workspaces**", (r) => r.fulfill({ json: [] }));
  await page.route("**/auth/v1/settings", (r) =>
    r.fulfill({ json: { external: { google: true } } }),
  );
  await page.goto("/");
  await page.getByRole("link", { name: /Past papers/ }).click();
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill("fixture-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/papers$/);
  await expect(
    page.getByRole("heading", { name: "Question papers", exact: true }),
  ).toBeVisible();
  await page.goto("/demo");
  await expect(page.getByText("Algorithms · Demo student")).toBeVisible();
  await page.screenshot({ path: info.outputPath("overview.png") });
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator("body")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
