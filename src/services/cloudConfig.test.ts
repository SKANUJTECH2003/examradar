import { expect, it } from "vitest";
import { checkCloudConfig } from "./cloudConfig";

const valid = {
  VITE_SUPABASE_URL: "https://example.supabase.co",
  VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
};
it("permits an explicit cloud config and an unconfigured local build", () => {
  expect(() => checkCloudConfig(valid, true)).not.toThrow();
  expect(() => checkCloudConfig({}, false)).not.toThrow();
});
it("rejects missing or partial cloud settings", () => {
  expect(() => checkCloudConfig({}, true)).toThrow();
  expect(() => checkCloudConfig({ VITE_GOOGLE_AUTH: "true" }, false)).toThrow();
  expect(() =>
    checkCloudConfig({ ...valid, VITE_SUPABASE_URL: "" }, false),
  ).toThrow();
});
it("rejects private keys and non-HTTPS endpoints before bundling", () => {
  expect(() =>
    checkCloudConfig(
      { ...valid, VITE_SUPABASE_PUBLISHABLE_KEY: "sb_secret_fixture" },
      true,
    ),
  ).toThrow();
  expect(() =>
    checkCloudConfig(
      { ...valid, VITE_SUPABASE_URL: "http://example.com" },
      true,
    ),
  ).toThrow();
});
