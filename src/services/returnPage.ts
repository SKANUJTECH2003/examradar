export const protectedPages = [
  "/dashboard",
  "/papers",
  "/syllabus",
  "/analyze",
  "/analytics",
  "/questions",
  "/planner",
  "/cheatsheet",
  "/reports",
  "/settings",
  "/demo",
  "/device",
];
export function destination() {
  const to = sessionStorage.getItem("er-next") || "";
  return protectedPages.includes(to) ? to : "/dashboard";
}

// Email apps open a new tab without the originating tab's sessionStorage.
const key = "er-pending-signup";
export function rememberSignup(id: string) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        id,
        path: destination(),
        expires: Date.now() + 3600000,
      }),
    );
  } catch {
    /* A blocked storage write must not interrupt sign-up. */
  }
}
export function restoreSignup(id: string) {
  try {
    const item = JSON.parse(localStorage.getItem(key) || "null");
    if (!item) return;
    if (item.id === id || item.expires <= Date.now())
      localStorage.removeItem(key);
    if (
      item.id === id &&
      item.expires > Date.now() &&
      protectedPages.includes(item.path)
    )
      sessionStorage.setItem("er-next", item.path);
  } catch {
    /* Keep the normal dashboard fallback. */
  }
}
