import { test, expect } from "@playwright/test";
test("feedback preserves the draft on failure and sends only the page, category and message", async ({
  page,
}) => {
  test.skip(!process.env.EXAMRADAR_CLOUD_TEST, "Cloud build required");
  const sent: unknown[] = [];
  await page.route("**/rest/v1/rpc/report_examradar", async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ json: sent.length > 1 });
  });
  await page.goto("/login?q=private#fragment");
  await page.getByRole("button", { name: "Feedback", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Message").fill("Sample feedback");
  await dialog.getByText("Send feedback").click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(dialog.getByLabel("Message")).toHaveValue("Sample feedback");
  await dialog.getByText("Send feedback").click();
  await expect(dialog.getByRole("status")).toContainText("saved");
  expect(sent[1]).toEqual({
    page_name: "/login",
    kind: "Bug",
    note: "Sample feedback",
  });
});
