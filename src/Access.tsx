import { fault } from "./services/monitor";
import { Feedback } from "./Feedback";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Logo } from "./Layout";
import { client } from "./services/storage";
import { rememberSignup } from "./services/returnPage";
export function Access({
  route,
  enter,
}: {
  route: string;
  enter: (s: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [googleReady, setGoogleReady] = useState(false);
  const [pendingAddress, setPendingAddress] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const reset = route === "/reset";
  const forgot = route === "/forgot";
  const signup = route === "/signup";
  const title = reset
    ? "Set new password"
    : forgot
      ? "Recover access"
      : signup
        ? "Create account"
        : "Sign in";
  const redirect = location.origin + "/dashboard";
  useEffect(() => {
    if (!client || reset || forgot) return;
    const controller = new AbortController();
    fetch(new URL("/auth/v1/settings", import.meta.env.VITE_SUPABASE_URL), {
      headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
      signal: controller.signal,
      cache: "no-store",
      redirect: "error",
    })
      .then(async (response) => {
        if (response.ok)
          setGoogleReady((await response.json()).external?.google === true);
      })
      .catch(() => {
        /* Email and local access remain available offline. */
      });
    return () => controller.abort();
  }, [reset, forgot]);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(
      () => setCooldown((n) => Math.max(0, n - 1)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [cooldown]);
  async function resend() {
    if (!client || !pendingAddress || cooldown || busy) return;
    setBusy(true);
    try {
      const { error } = await client.auth.resend({
        type: "signup",
        email: pendingAddress,
        options: { emailRedirectTo: redirect },
      });
      if (error) throw error;
      setNotice(
        "Check your inbox and spam folder for the latest verification link.",
      );
      setCooldown(60);
    } catch (e) {
      fault("Login error");
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function submit(google = false) {
    if (!client) return;
    setBusy(true);
    try {
      if (google) {
        sessionStorage.removeItem("er-mode");
        const { error } = await client.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: redirect },
        });
        if (error) throw error;
      } else if (forgot) {
        const { error } = await client.auth.resetPasswordForEmail(email, {
          redirectTo: location.origin + "/reset",
        });
        if (error) throw error;
        setNotice("Check your email for a recovery link.");
      } else if (reset) {
        const { data, error } = await client.auth.updateUser({ password });
        if (error) throw error;
        enter(data.user.id);
      } else {
        const result = signup
          ? await client.auth.signUp({
              email,
              password,
              options: { emailRedirectTo: redirect },
            })
          : await client.auth.signInWithPassword({ email, password });
        if (result.error?.code === "email_not_confirmed") {
          setPendingAddress(email);
          setNotice("Verify your email before signing in.");
          return;
        }
        if (result.error) throw result.error;
        if (result.data.session) enter(result.data.session.user.id);
        else {
          if (signup && result.data.user?.id)
            rememberSignup(result.data.user.id);
          setPendingAddress(email);
          setCooldown(60);
          setPassword("");
          setNotice("Check your email to verify your account.");
        }
      }
    } catch (e) {
      fault("Login error");
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="er access paper-login">
      <section className="box stack">
        <Link to="/">
          <Logo />
        </Link>
        <h1>{client ? title : "Start studying"}</h1>
        {client && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            {!reset && (
              <label>
                Email
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setPendingAddress("");
                    setNotice("");
                  }}
                />
              </label>
            )}
            {!forgot && (
              <label>
                Password
                <input
                  required
                  type="password"
                  minLength={8}
                  autoComplete={
                    signup || reset ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
            )}
            <button className="primary-btn" disabled={busy}>
              {title}
            </button>
            {notice && <p role="status">{notice}</p>}
            {pendingAddress && (
              <button
                type="button"
                className="secondary-btn"
                disabled={busy || cooldown > 0}
                onClick={resend}
              >
                {cooldown
                  ? "Resend in " + cooldown + "s"
                  : "Resend verification email"}
              </button>
            )}
            {!forgot && !reset && (
              <button
                type="button"
                className="secondary-btn"
                disabled={busy || !googleReady}
                style={{ visibility: googleReady ? "visible" : "hidden" }}
                onClick={() => submit(true)}
              >
                Continue with Google
              </button>
            )}
            <div className="row">
              <Link to={signup || forgot || reset ? "/login" : "/signup"}>
                {signup || forgot || reset ? "Sign in" : "Create account"}
              </Link>
              <Link to="/forgot">Forgot password?</Link>
            </div>
          </form>
        )}
        {!client && (
          <>
            {" "}
            <p>
              Local mode saves papers and progress in this browser. Anyone with
              this browser profile can open them. Clearing site data removes
              them.
            </p>
            <button className="primary-btn" onClick={() => enter("local")}>
              Continue on this device
            </button>
            <button className="secondary-btn" onClick={() => enter("demo")}>
              Explore sample papers
            </button>
          </>
        )}
        <Feedback />
        <Link to="/privacy">Privacy & terms</Link>
      </section>
    </main>
  );
}
