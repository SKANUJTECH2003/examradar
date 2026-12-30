import assert from "node:assert/strict";
const site = "https://examradar-one.vercel.app";
const api = process.env.VITE_SUPABASE_URL;
const apikey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
assert(api?.startsWith("https://") && apikey?.startsWith("sb_publishable_"));
async function check(label, url, status, validate, options = {}) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const start = performance.now();
      const response = await fetch(url, {
        ...options,
        redirect: "error",
        signal: AbortSignal.timeout(12000),
      });
      assert.equal(response.status, status);
      assert(await validate(response));
      console.log(label, "OK", Math.round(performance.now() - start), "ms");
      return;
    } catch {
      if (attempt === 3) throw Error(label + " failed three checks");
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}
const headers = { apikey };
const checks = await Promise.allSettled([
  check("Site", site + "/login", 200, async (response) => {
    const html = await response.text();
    const asset = html.match(/src="(\/assets\/index-[\w-]+\.js)"/)?.[1];
    if (!asset || !html.includes("ExamRadar")) return false;
    await check("App bundle", site + asset, 200, (r) =>
      r.headers.get("content-type")?.includes("javascript"),
    );
    return true;
  }),
  check(
    "Auth",
    api + "/auth/v1/settings",
    200,
    async (r) => {
      const x = await r.json();
      return (
        x.external.google &&
        x.external.email &&
        !x.mailer_autoconfirm &&
        !x.disable_signup
      );
    },
    { headers },
  ),
  check(
    "Workspace privacy",
    api + "/rest/v1/workspaces?select=version&limit=0",
    401,
    async (r) => (await r.json()).code === "42501",
    { headers },
  ),
  check(
    "Feedback privacy",
    api + "/rest/v1/examradar_feedback?select=id&limit=0",
    401,
    async (r) => (await r.json()).code === "42501",
    { headers },
  ),
  check(
    "Database and report validation",
    api + "/rest/v1/rpc/report_examradar",
    200,
    async (r) => (await r.json()) === false,
    {
      method: "POST",
      headers: { apikey, "Content-Type": "application/json" },
      body: JSON.stringify({ page_name: "/", kind: "Bug", note: "" }),
    },
  ),
]);
for (const result of checks)
  if (result.status === "rejected") {
    console.error(result.reason.message);
    process.exitCode = 1;
  }
