import { client } from "./storage";
const routes = new Set(
  "/ /login /signup /forgot /reset /demo /dashboard /papers /syllabus /analyze /analytics /questions /planner /cheatsheet /reports /settings /privacy".split(
    " ",
  ),
);
export const safePage = (path: string) => (routes.has(path) ? path : "other");
export async function report(
  kind: string,
  note = "",
  page = location.pathname,
) {
  if (!client) return false;
  const { data, error } = await client
    .rpc("report_examradar", { page_name: safePage(page), kind, note })
    .abortSignal(AbortSignal.timeout(12000));
  return !error && data === true;
}
const seen = new Set<string>();
export function fault(
  kind:
    | "Import error"
    | "Load error"
    | "Save error"
    | "Browser error"
    | "Login error",
) {
  if (
    location.hostname !== "examradar-one.vercel.app" ||
    navigator.doNotTrack === "1" ||
    !navigator.onLine
  )
    return;
  const key = kind + safePage(location.pathname);
  if (seen.has(key)) return;
  seen.add(key);
  void report(kind).catch(() => {});
}
