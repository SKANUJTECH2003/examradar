import { test, expect, vi, afterEach } from "vitest";
import { destination, rememberSignup, restoreSignup } from "./returnPage";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
function memory() {
  const map = new Map<string, string>();
  return {
    setItem: (k: string, v: string) => map.set(k, v),
    getItem: (k: string) => map.get(k),
    removeItem: (k: string) => map.delete(k),
  };
}
function setup(path: string) {
  vi.stubGlobal("localStorage", memory());
  vi.stubGlobal("sessionStorage", memory());
  sessionStorage.setItem("er-next", path);
  rememberSignup("a");
  vi.stubGlobal("sessionStorage", memory());
}
test("only the matching signup can restore a new tab once", () => {
  setup("/questions");
  restoreSignup("b");
  expect(destination()).toBe("/dashboard");
  restoreSignup("a");
  expect(destination()).toBe("/questions");
  vi.stubGlobal("sessionStorage", memory());
  restoreSignup("a");
  expect(destination()).toBe("/dashboard");
});
test("expired and external routes fall back to overview", () => {
  setup("https://example.org");
  restoreSignup("a");
  expect(destination()).toBe("/dashboard");
  vi.useFakeTimers();
  setup("/papers");
  vi.advanceTimersByTime(3600001);
  restoreSignup("a");
  expect(destination()).toBe("/dashboard");
});
