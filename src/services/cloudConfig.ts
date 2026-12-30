export function checkCloudConfig(
  env: Record<string, string | undefined>,
  required: boolean,
) {
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key && !required && env.VITE_GOOGLE_AUTH !== "true") return;
  if (!url || !key) {
    throw Error(
      "Cloud builds require VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  const endpoint = new URL(url);
  if (
    endpoint.protocol !== "https:" ||
    endpoint.origin !== url.replace(/\/$/, "")
  ) {
    throw Error(
      "Use the HTTPS Supabase project origin without a path or credentials.",
    );
  }
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw Error(
      "Use a Supabase publishable key, never a secret or service role key.",
    );
  }
}
