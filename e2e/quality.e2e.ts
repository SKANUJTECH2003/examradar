import { test, expect } from "@playwright/test";
import { jsPDF } from "jspdf";
test("multi-page marks, footer and short text", async ({ page }) => {
  await page.goto("/login");
  await page.getByText("Continue on this device").click();
  await page.getByText("3 · Add papers").click();
  const pdf = new jsPDF();
  pdf.text(
    ["Section A", "Q1. Explain graph traversal [5]", "Page 1 of 2"],
    10,
    20,
  );
  pdf.addPage();
  pdf.text("Q2. Define BFS [3]", 10, 20);
  await page.locator("input[type=file]").setInputFiles({
    name: "graphs-2025.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(pdf.output("arraybuffer")),
  });
  await expect(page.getByLabel("Question 2")).toHaveValue("Define BFS", {
    timeout: 30000,
  });
  await expect(page.getByLabel("Question 1")).toHaveValue(
    "Explain graph traversal",
  );
  await expect(page.getByLabel("Marks", { exact: true }).first()).toHaveValue(
    "5",
  );
  await expect(page.getByLabel("Marks", { exact: true }).last()).toHaveValue(
    "3",
  );
});
test("small phones and tablet across public and workspace pages", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of [
    "/",
    "/privacy",
    "/signup",
    "/forgot",
    "/login",
    "/demo",
    "/papers",
    "/syllabus",
    "/analyze",
    "/analytics",
    "/questions",
    "/planner",
    "/cheatsheet",
    "/reports",
    "/settings",
  ]) {
    await page.goto(path);
    if (path === "/demo") await page.waitForURL("**/dashboard");
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 10000 });
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 740 });
      const extra = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect.soft(extra, path + " " + width).toBe(0);
    }
  }
  expect(errors).toEqual([]);
});
test("year, unit, search, repeats and persisted revision notes", async ({
  page,
}) => {
  await page.goto("/demo");
  await page.waitForURL("**/dashboard");
  await page.goto("/questions");
  const questions = page.getByText("Save for revision", { exact: true });
  await expect(questions).toHaveCount(9);
  await page.getByLabel("Repeated only").check();
  await expect(questions).toHaveCount(6);
  await page.getByLabel("Year", { exact: true }).selectOption("2024");
  await expect(questions).toHaveCount(2);
  await page.getByLabel("Unit", { exact: true }).selectOption("Unit I");
  await expect(questions).toHaveCount(1);
  const search = page.getByPlaceholder("Search questions or topics");
  await search.fill("knapsack");
  await expect(questions).toHaveCount(0);
  await search.fill("merge");
  await questions.click();
  await expect(page.getByText("Remove from revision")).toBeVisible();
  await page.goto("/cheatsheet");
  page.once("dialog", (d) => d.accept("Review merge step"));
  await page.getByText("Edit note").click();
  await expect(page.getByText("Note saved")).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Review merge step/)).toBeVisible();
});
test("malformed PDF recovery, Hindi TXT and batch queue", async ({ page }) => {
  await page.goto("/login");
  await page.getByText("Continue on this device").click();
  await page.getByText("3 · Add papers").click();
  const upload = page.locator("input[type=file]");
  await upload.setInputFiles([
    {
      name: "broken.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("broken"),
    },
    ...["प्रश्न १. खोज समझाइए [८ अंक]", "Q1. Define SQL [3]"].map((text, i) => ({
      name: i + ".txt",
      mimeType: "text/plain",
      buffer: Buffer.from(text),
    })),
  ]);
  await expect(page.getByText(/2 pending/)).toBeVisible({ timeout: 15000 });
  await expect(page.getByLabel("Marks", { exact: true })).toHaveValue("8");
  await page.getByText("Save paper", { exact: true }).click();
  await expect(page.getByLabel("Question 1")).toHaveValue("Define SQL");
});
test.describe("touch screen", () => {
  test.use({
    viewport: { width: 375, height: 800 },
    hasTouch: true,
    isMobile: true,
  });
  test("tap through menu and change theme", async ({ page }) => {
    await page.goto("/demo");
    await page.waitForURL("**/dashboard");
    await page.getByRole("button", { name: "Open navigation" }).tap();
    await page.getByRole("link", { name: "Exam Intelligence" }).tap();
    await expect(
      page.getByRole("heading", { name: "Exam intelligence", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Open navigation" }),
    ).toBeVisible();
    const color = () =>
      page.locator("body").evaluate((el) => getComputedStyle(el).color);
    const before = await color();
    await page
      .getByRole("button", { name: "Switch theme" })
      .tap({ timeout: 4000 });
    await expect.poll(color).not.toBe(before);
  });
});
test("three repository PDFs retain every question, year and mark", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByText("Continue on this device").click();
  await page.getByText("3 · Add papers").click();
  await page
    .locator("input[type=file]")
    .setInputFiles(
      [2023, 2024, 2025].map((y) => "docs/samples/DAA-" + y + ".pdf"),
    );
  for (const [year, marks] of [
    [2023, 5],
    [2024, 7],
    [2025, 6],
  ]) {
    await expect(page.getByLabel("Year", { exact: true })).toHaveValue(
      String(year),
      { timeout: 20000 },
    );
    await expect(page.getByLabel("Marks", { exact: true })).toHaveCount(2);
    await expect(page.getByLabel("Marks", { exact: true }).first()).toHaveValue(
      "8",
    );
    await expect(page.getByLabel("Marks", { exact: true }).last()).toHaveValue(
      String(marks),
    );
    await page.getByText("Save paper", { exact: true }).click();
  }
  await expect(page.getByText("View & edit")).toHaveCount(3);
  await page.goto("/questions");
  await expect(
    page.getByText("Save for revision", { exact: true }),
  ).toHaveCount(6);
  await page.getByLabel("Repeated only").check();
  await expect(
    page.getByText("Save for revision", { exact: true }),
  ).toHaveCount(2);
});
if (process.env.EXAMRADAR_MIT_PDF)
  test("MIT 6.006 spring 2020 final", async ({ page }) => {
    await page.goto("/login");
    await page.getByText("Continue on this device").click();
    await page.getByText("3 · Add papers").click();
    await page
      .locator("input[type=file]")
      .setInputFiles(process.env.EXAMRADAR_MIT_PDF!);
    const marks = page.getByLabel("Marks", { exact: true });
    await expect(marks).toHaveCount(10, { timeout: 20000 });
    expect(
      await marks.evaluateAll((nodes) =>
        nodes.map((n) => Number((n as HTMLInputElement).value)),
      ),
    ).toEqual([2, 40, 24, 14, 20, 14, 14, 18, 16, 18]);
    await expect(page.getByLabel("Question 10")).not.toHaveValue(
      /scratch paper/i,
    );
  });
