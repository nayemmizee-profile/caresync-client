"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Stethoscope, UserRound } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "../../lib/auth-client";
import { dashboardForRole } from "../../lib/constants";

function passwordProblem(pw: string) {
  if (pw.length < 6) return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(pw)) return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(pw)) return "Password must include at least one lowercase letter.";
  return "";
}

function RegisterInner() {
  const params = useSearchParams();
  const presetRole = params.get("role") === "operator" ? "operator" : "patient";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [role, setRole] = useState(presetRole);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const problem = passwordProblem(password);
    if (problem) { setError(problem); return; }
    setBusy(true);
    const r = await authClient.signUp.email({
      email, password, name,
      role, phone: phone || undefined, image: image || undefined,
    } as any);
    setBusy(false);
    if (r.error) {
      setError(r.error.message || "Unable to create account. The email may already be registered.");
      return;
    }
    toast.success(`Account created — welcome to CareSync, ${name.split(" ")[0]}!`);
    router.push(dashboardForRole(role));
    router.refresh();
  }

  async function google() {
    const r = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard/patient" });
    if ((r as any)?.error) toast.error("Google sign-in is not configured yet (add GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).");
  }

  return (
    <main className="page">
      <form className="form form-wide" onSubmit={submit}>
        <h1 style={{ marginTop: 0 }}>Create account</h1>
        <p className="meta" style={{ marginTop: -8 }}>Book verified specialists, pay securely and keep your care history in one place.</p>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Role picker */}
        <span className="field" style={{ marginBottom: 8 }}><span>I am joining as</span></span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }} role="radiogroup" aria-label="Account role">
          <button type="button" role="radio" aria-checked={role === "patient"} onClick={() => setRole("patient")}
            className="card" style={{ cursor: "pointer", textAlign: "left", padding: 16, borderColor: role === "patient" ? "var(--brand)" : undefined, borderWidth: role === "patient" ? 2 : 1 }}>
            <UserRound size={22} style={{ color: "var(--brand)" }} />
            <div style={{ fontWeight: 800, marginTop: 6 }}>Patient</div>
            <div className="meta" style={{ fontSize: 13 }}>Find doctors &amp; book consultations</div>
          </button>
          <button type="button" role="radio" aria-checked={role === "operator"} onClick={() => setRole("operator")}
            className="card" style={{ cursor: "pointer", textAlign: "left", padding: 16, borderColor: role === "operator" ? "var(--brand)" : undefined, borderWidth: role === "operator" ? 2 : 1 }}>
            <Stethoscope size={22} style={{ color: "var(--brand)" }} />
            <div style={{ fontWeight: 800, marginTop: 6 }}>Doctor / Operator</div>
            <div className="meta" style={{ fontSize: 13 }}>Offer slots &amp; treat patients</div>
          </button>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Full name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Ayesha Rahman" autoComplete="name" />
          </label>
          <label className="field">
            <span>Phone (optional)</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" autoComplete="tel" />
          </label>
        </div>

        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" />
        </label>

        <label className="field">
          <span>Password</span>
          <div style={{ position: "relative" }}>
            <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
              required placeholder="Minimum 6 characters, upper + lower case" autoComplete="new-password" style={{ paddingRight: 44 }} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
              style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", background: "none", border: 0, cursor: "pointer", color: "var(--muted)", display: "grid" }}>
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {password && passwordProblem(password) === "" && (
            <small style={{ color: "var(--success)" }}>Password strength looks good.</small>
          )}
        </label>

        <label className="field">
          <span>Profile image URL <span className="meta">(optional — you can upload later in Profile)</span></span>
          <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" inputMode="url" />
        </label>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? <><Loader2 className="spinner" size={17} /> Creating account…</> : "Create account"}
        </button>

        <div className="or-row">or</div>
        <button type="button" className="btn btn-outline btn-block" onClick={google}>
          Continue with Google
        </button>

        <p style={{ textAlign: "center", marginBottom: 0 }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--brand)", fontWeight: 700 }}>Login</Link>
        </p>
      </form>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="center-state"><Loader2 className="spinner" size={30} /></main>}>
      <RegisterInner />
    </Suspense>
  );
}
