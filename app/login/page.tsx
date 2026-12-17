"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "../../lib/auth-client";
import { dashboardForRole } from "../../lib/constants";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@caresync.com", password: "Admin@1234" },
  { label: "Doctor / Operator", email: "doctor@caresync.com", password: "Doctor@123" },
  { label: "Patient", email: "patient@caresync.com", password: "Patient@123" },
];

function LoginInner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");

  async function afterLogin() {
    const sess = await authClient.getSession().catch(() => null);
    const role = (sess?.data?.user as any)?.role || "patient";
    toast.success("Welcome back to CareSync!");
    router.push(next && next.startsWith("/") ? next : dashboardForRole(role));
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await authClient.signIn.email({ email, password });
    setBusy(false);
    if (r.error) {
      setError(r.error.message || "Unable to sign in. Check your email and password.");
      return;
    }
    await afterLogin();
  }

  async function google() {
    const r = await authClient.signIn.social({ provider: "google", callbackURL: dashboardForRole("patient") });
    if ((r as any)?.error) toast.error("Google sign-in is not configured yet (add GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).");
  }

  return (
    <main className="page">
      <form className="form" onSubmit={submit}>
        <h1 style={{ marginTop: 0 }}>Welcome back</h1>
        <p className="meta" style={{ marginTop: -8 }}>Sign in to book consultations and manage your care.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" />
        </label>
        <label className="field">
          <span>Password</span>
          <div style={{ position: "relative" }}>
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
              required placeholder="Your password" autoComplete="current-password" style={{ paddingRight: 44 }} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
              style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", background: "none", border: 0, cursor: "pointer", color: "var(--muted)", display: "grid" }}>
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </label>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? <><Loader2 className="spinner" size={17} /> Signing in…</> : <><Lock size={17} /> Login</>}
        </button>

        <div className="or-row">or continue with</div>
        <button type="button" className="btn btn-outline btn-block" onClick={google}>
          <Mail size={17} /> Sign in with Google
        </button>

        <div className="demo-creds" aria-label="Demo accounts">
          <p className="meta" style={{ margin: "4px 0 0", fontSize: 13 }}>
            Demo accounts — tap to fill (created by <code>npm run seed:users</code>):
          </p>
          {DEMO_ACCOUNTS.map((a) => (
            <button key={a.email} type="button" onClick={() => { setEmail(a.email); setPassword(a.password); setError(""); }}>
              <b>{a.label}:</b> {a.email} · {a.password}
            </button>
          ))}
        </div>

        <p style={{ textAlign: "center", marginBottom: 0 }}>
          New to CareSync? <Link href="/register" style={{ color: "var(--brand)", fontWeight: 700 }}>Create account</Link>
        </p>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="center-state"><Loader2 className="spinner" size={30} /></main>}>
      <LoginInner />
    </Suspense>
  );
}
