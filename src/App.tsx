import { Analytics } from "@vercel/analytics/react";
import { safePage, fault } from "./services/monitor";
import { useState, useEffect, lazy, Suspense } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
const Landing = lazy(() => import("./Landing"));
import { Access } from "./Access";
import { client, personal } from "./services/storage";
import "./workspace.css";
const Workspace = lazy(() => import("./Workspace"));
export default function App() {
  const { pathname: path } = useLocation();
  const go = useNavigate();
  const [user, setUser] = useState<string | null>(client ? null : "");
  const [mode, setMode] = useState(() => {
    const value = sessionStorage.getItem("er-mode");
    return value === "demo" || value === "local" ? value : "";
  });
  useEffect(() => {
    document.documentElement.dataset.theme =
      localStorage.getItem("examradar-theme") || "dark";
    const sub = client?.auth.onAuthStateChange((event, s) => {
      setUser(s?.user.id || "");
      if (event === "PASSWORD_RECOVERY") go("/reset");
      if (
        event === "PASSWORD_RECOVERY" ||
        (event === "SIGNED_IN" && location.hash.includes("access_token"))
      ) {
        setMode("");
        sessionStorage.removeItem("er-mode");
      }
    });
    return () => sub?.data.subscription.unsubscribe();
  }, [go]);
  const id = mode || user;
  function enter(next: string) {
    const m = personal(next) ? "" : next;
    setMode(m);
    sessionStorage.setItem("er-mode", m);
    if (personal(next)) setUser(next);
    go("/dashboard", { replace: true });
  }
  useEffect(() => {
    if (path === "/demo") {
      sessionStorage.setItem("er-mode", "demo");
      location.replace("/dashboard");
    }
  }, [path, go]);
  async function leave() {
    if (!mode && user && client) {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) {
        toast.error(error.message);
        return;
      }
    }
    sessionStorage.removeItem("er-mode");
    setMode("");
    if (!mode) setUser("");
    go(mode && user ? "/dashboard" : "/login", { replace: true });
  }
  useEffect(() => {
    const handler = () => fault("Browser error");
    window.addEventListener("error", handler);
    window.addEventListener("unhandledrejection", handler);
    return () => {
      window.removeEventListener("error", handler);
      window.removeEventListener("unhandledrejection", handler);
    };
  }, []);
  const wait = (
    <main className="er access" role="status">
      Opening workspace…
    </main>
  );
  return (
    <>
      <Toaster richColors />
      {location.hostname === "examradar-one.vercel.app" &&
        navigator.doNotTrack !== "1" && (
          <Analytics
            route={safePage(path)}
            path={safePage(path) === "other" ? "/other" : path}
            beforeSend={(event) => {
              const page = safePage(
                new URL(event.url, location.origin).pathname,
              );
              return {
                ...event,
                url: location.origin + (page === "other" ? "/other" : page),
              };
            }}
          />
        )}
      {path === "/" ? (
        <Suspense fallback={wait}>
          <Landing />
        </Suspense>
      ) : path === "/privacy" ? (
        <main className="er access">
          <article className="box stack">
            <h1>Privacy & terms</h1>
            <p>
              We use Vercel Web Analytics for visitor counts and page views. We
              send the page and error category to Supabase when an action fails.
              These reports exclude paper text, search terms and account
              identifiers. Do Not Track disables automatic reporting. Optional
              feedback includes your message, category and page. Reports older
              than 60 days are cleared on the next accepted submission.
            </p>
            <p>
              Upload only material you are permitted to use. Avoid personal
              identifiers. OCR runs in this browser. Demo and device workspaces
              use browser storage. Signed-in cloud workspaces store your
              profile, papers, questions and progress with Supabase. Delete
              individual papers in Papers or your workspace in Settings. Browser
              downloads remain on your device.
            </p>
            <p>
              Review extracted text and marks before relying on charts. Past
              patterns cannot predict exam questions. Use revision materials in
              accordance with your school’s rules.
            </p>
            <Link to="/login">Back to study</Link>
          </article>
        </main>
      ) : ["/login", "/signup", "/forgot", "/reset"].includes(path) ? (
        <Access key={path} route={path} enter={enter} />
      ) : id === null || path === "/demo" ? (
        wait
      ) : !id ? (
        <Navigate to="/login" replace />
      ) : (
        <Suspense fallback={wait}>
          <Workspace key={id} id={id} leave={leave} />
        </Suspense>
      )}
    </>
  );
}
