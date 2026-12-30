import assert from "node:assert/strict";
import { loadEnv } from "vite";

const env = loadEnv("cloud", process.cwd(), "VITE_");
const base = env.VITE_SUPABASE_URL;
const apikey = env.VITE_SUPABASE_PUBLISHABLE_KEY;
assert(base?.startsWith("https://") && apikey?.startsWith("sb_publishable_"));
const get = (path) => fetch(base + path, {
  headers: { apikey },
  redirect: "error",
  signal: AbortSignal.timeout(20000),
});
const response = await get("/auth/v1/settings");
assert.equal(response.status, 200, "Check project URL and publishable key");
const settings = await response.json();
assert.equal(settings.external.email, true, "Email sign-in disabled");
assert.equal(settings.mailer_autoconfirm, false, "Email confirmation disabled");
assert.equal(settings.disable_signup, false, "Registration disabled");
if (env.VITE_GOOGLE_AUTH === "true") assert.equal(settings.external.google,true);
const workspace = await get("/rest/v1/workspaces?select=version&limit=1");
assert.equal(workspace.status, 401, "Unexpected anonymous workspace access");
assert.equal((await workspace.json()).code, "42501");
console.log("Auth settings and anonymous workspace denial verified.");
