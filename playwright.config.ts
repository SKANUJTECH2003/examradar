import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: process.env.EXAMRADAR_TEST_URL || "http://127.0.0.1:4281",
    browserName: process.env.EXAMRADAR_WEBKIT ? "webkit" : "chromium",
    channel:
      !process.env.EXAMRADAR_WEBKIT && process.platform === "win32"
        ? "msedge"
        : undefined,
  },
  webServer: process.env.EXAMRADAR_TEST_URL
    ? undefined
    : {
        command:
          "npm run preview -- --host 127.0.0.1 --port 4281 --strictPort --bypass-lock",
        url: "http://127.0.0.1:4281",
        reuseExistingServer: false,
      },
});
