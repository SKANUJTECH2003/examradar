import { test, expect } from "@playwright/test";
import { jsPDF } from "jspdf";
test("real paper to revision, persistence, deletion and demo isolation", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByText("Continue on this device").click();
  await expect(page.getByText("Build your first analysis")).toBeVisible();
  await page.getByText("2 · Add syllabus").click();
  await page
    .getByLabel("Syllabus", { exact: true })
    .fill("Unit I: Indexing, Transactions");
  await page.getByText("Save syllabus & match questions").click();
  await expect(page.getByText("Saved 2 topics")).toBeVisible();
  await page.getByText("Continue to papers", { exact: false }).click();
  await expect(
    page.getByRole("heading", { name: "Question papers", exact: true }),
  ).toBeVisible();
  const pdf = new jsPDF();
  pdf.text(
    ["Q1. Explain indexing [5]", "Q2. Explain transactions [10]"],
    10,
    20,
  );
  await page.locator("input[type=file]").setInputFiles({
    name: "DBMS-2024.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(pdf.output("arraybuffer")),
  });
  await expect(page.getByLabel("Question 2")).toHaveValue(
    "Explain transactions",
    { timeout: 15000 },
  );
  await page.getByText("Save paper", { exact: true }).click();
  await page.getByText("Analyze saved papers", { exact: false }).click();
  await expect(page.getByText("Transactions", { exact: true })).toBeVisible();
  await expect(page.getByText("15 marks · 100%")).toBeVisible();
  await page.getByText("Explore questions", { exact: false }).click();
  await page.getByText("Save for revision").first().click();
  await expect(page.getByText("Remove from revision")).toBeVisible();
  await page.goto("/cheatsheet");
  await expect(page.getByText("Explain indexing")).toBeVisible();
  await page.goto("/demo");
  await expect(page.getByText("Algorithms · Demo student")).toBeVisible();
  await expect(page.getByText("Transactions")).toHaveCount(0);
  await page.getByText("Exit", { exact: true }).click();
  await page.getByText("Continue on this device").click();
  await page.getByText("Manage papers").click();
  await page.getByText("Preview", { exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByText("Close preview").click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Delete", { exact: true }).click();
  await expect(page.getByText("DBMS-2024.pdf")).toHaveCount(0);
  await page.goto("/dashboard");
  await expect(page.getByText("Build your first analysis")).toBeVisible();
});
test("mobile demo pages fit screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/demo");
  await page.waitForURL("**/dashboard");
  for (const path of [
    "dashboard",
    "papers",
    "questions",
    "reports",
    "planner",
    "settings",
  ]) {
    await page.goto("/" + path);
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBeLessThanOrEqual(375);
  }
});
for (const force of [true, false])
  test("image-only PDF uses bundled OCR, forced=" + force, async ({ page }) => {
    page.on("pageerror", (e) => console.log(e.message));
    await page.goto("/login");
    await page.getByText("Continue on this device").click();
    await page.getByText("3 · Add papers").click();
    const doc = new jsPDF();
    const fixture = await page.context().newPage();
    await fixture.setContent(
      '<div style="width:820px;padding:50px;background:white;color:black;font:52px Arial">Explain binary search</div>',
    );
    const png = await fixture.locator("div").screenshot();
    await fixture.close();
    doc.addImage(new Uint8Array(png), "PNG", 10, 15, 185, 32);
    if (force) await page.getByLabel("Force OCR", { exact: false }).check();
    await page.locator("input[type=file]").setInputFiles({
      name: "scan.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(doc.output("arraybuffer")),
    });
    await expect(page.getByLabel("Question 1")).toHaveValue(/binary search/i, {
      timeout: 35000,
    });
  });
test("edited profile, plan and progress survive refresh", async ({ page }) => {
  await page.goto("/demo");
  await page.waitForURL("**/dashboard");
  await page.goto("/settings");
  await page.locator("input[name=name]").fill("QA Student");
  await page.getByText("Save changes").click();
  await expect(page.getByText("Profile saved")).toBeVisible();
  await page.goto("/planner");
  await page.getByLabel("Minutes per day").fill("35");
  await page.getByText("Update plan").click();
  await expect(page.getByText("Plan updated")).toBeVisible();
  await page.getByLabel("Merge sort").click();
  await expect(page.getByLabel("Merge sort")).toBeChecked();
  await page.reload();
  await expect(page.getByLabel("Merge sort")).toBeChecked();
  await expect(page.getByLabel("Minutes per day")).toHaveValue("35");
  await page.goto("/dashboard");
  await expect(page.getByText("Algorithms · QA Student")).toBeVisible();
});

test("landing to demo and printable report", async ({ page }, info) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Explore live demo" }).click();
  await expect(
    page.getByRole("heading", { name: "Study overview" }),
  ).toBeVisible();
  await page.screenshot({ path: info.outputPath("overview.png") });
  await page.getByRole("link", { name: "Reports", exact: true }).click();
  await expect(
    page.getByText("9 questions", { exact: false }).last(),
  ).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sidebar")).toBeHidden();
  const pdf = await page.pdf({ format: "A4" });
  expect(pdf.length).toBeGreaterThan(10000);
});
test("mobile navigation, manual corrections and subject isolation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/login");
  await page.getByText("Continue on this device").click();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "My Question Papers" }).click();
  await page.getByLabel("Paste questions").fill("Q1. Explain indexing");
  await page.getByText("Review pasted questions").click();
  await page.getByLabel("Marks", { exact: true }).fill("7");
  await page.getByLabel("Topic", { exact: true }).fill("DBMS");
  await page.getByText("Save paper", { exact: true }).click();
  await expect(page.getByText("View & edit")).toBeVisible();
  page.once("dialog", (d) => d.accept("Physics"));
  await page.getByText("+ Subject", { exact: true }).click();
  await page.waitForURL("**/syllabus");
  await page.goto("/dashboard");
  await expect(page.getByText("Build your first analysis")).toBeVisible();
  await page
    .getByLabel("Current subject")
    .selectOption({ label: "My subject" });
  await expect(page.getByRole("heading", { name: "DBMS" })).toBeVisible();
});
test("Google availability and verification resend without sending mail", async ({
  page,
}) => {
  test.skip(!process.env.EXAMRADAR_CLOUD_TEST, "Requires a cloud build");
  await page.route("**/auth/v1/settings", (route) =>
    route.fulfill({ json: { external: { google: true } } }),
  );
  await page.route("**/auth/v1/token**", (route) =>
    route.fulfill({
      status: 400,
      headers: {
        "x-supabase-api-version": "2024-01-01",
        "access-control-expose-headers": "x-supabase-api-version",
      },
      json: { code: "email_not_confirmed", message: "Email not confirmed" },
    }),
  );
  await page.route("**/auth/v1/resend**", (route) =>
    route.fulfill({ json: {} }),
  );
  await page.goto("/login");
  await expect(page.getByText("Continue with Google")).toBeVisible();
  await page
    .getByLabel("Email", { exact: true })
    .fill("student@example.invalid");
  await page.getByLabel("Password", { exact: true }).fill("fixture-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page
    .getByRole("button", { name: "Resend verification email" })
    .click({ timeout: 6000 });
  await expect(page.getByText(/Check your inbox/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Resend in/ })).toBeDisabled();
});
