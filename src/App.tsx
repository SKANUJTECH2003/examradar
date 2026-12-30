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
import {
  protectedPages,
  destination,
  restoreSignup,
} from "./services/returnPage";
// Capture the callback type before Supabase clears the URL fragment.
let signupCallback =
  location.pathname === "/dashboard" &&
  new URLSearchParams(location.hash.slice(1)).get("type") === "signup";
function LoginGate({ path }: { path: string }) {
  const go = useNavigate();
  useEffect(() => {
    sessionStorage.removeItem("er-mode");
    sessionStorage.setItem(
      "er-next",
      protectedPages.includes(path) ? path : "/dashboard",
    );
    go("/login", { replace: true });
  }, [go, path]);
  return null;
}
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
      localStorage.getItem("er-paper-theme") || "light";
    const sub = client?.auth.onAuthStateChange((event, s) => {
      if (
        signupCallback &&
        s &&
        (event === "SIGNED_IN" || event === "INITIAL_SESSION")
      ) {
        signupCallback = false;
        restoreSignup(s.user.id);
        setMode("");
        sessionStorage.removeItem("er-mode");
      }
      setUser(s?.user.id || "");
      if (!s) {
        setMode("");
        sessionStorage.removeItem("er-mode");
      }
      if (event === "PASSWORD_RECOVERY") sessionStorage.removeItem("er-next");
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
  const id = client && !user ? user : mode || user;
  function enter(next: string) {
    const m = personal(next) ? "" : next;
    setMode(m);
    sessionStorage.setItem("er-mode", m);
    if (personal(next)) setUser(next);
    if (!client || path === "/reset") go("/dashboard", { replace: true });
  }
  useEffect(() => {
    if (path === "/") sessionStorage.removeItem("er-next");
    if (client && !user) return;
    if (path === "/demo" || path === "/device") {
      sessionStorage.removeItem("er-next");
      const selected = path === "/demo" ? "demo" : "local";
      sessionStorage.setItem("er-mode", selected);
      location.replace("/dashboard");
    } else if (
      user &&
      path === "/dashboard" &&
      sessionStorage.getItem("er-next")
    ) {
      const target = destination();
      sessionStorage.removeItem("er-next");
      if (target !== path) go(target, { replace: true });
    }
  }, [path, go, user]);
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
    go(mode && user ? "/dashboard" : client ? "/" : "/login", {
      replace: true,
    });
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
          <Landing signedIn={!!user} cloud={!!client} />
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
        user && (path === "/login" || path === "/signup") ? (
          <Navigate to="/dashboard" replace />
        ) : (
          <Access key={path} route={path} enter={enter} />
        )
      ) : id === null ||
        (user && path === "/dashboard" && destination() !== "/dashboard") ||
        (!client && ["/demo", "/device"].includes(path)) ? (
        wait
      ) : !id ? (
        <LoginGate path={path} />
      ) : path === "/demo" || path === "/device" ? (
        wait
      ) : !protectedPages.includes(path) ? (
        <Navigate to="/dashboard" replace />
      ) : (
        <Suspense fallback={wait}>
          <Workspace key={id} id={id} leave={leave} />
        </Suspense>
      )}
    </>
  );
}
