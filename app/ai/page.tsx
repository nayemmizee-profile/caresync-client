"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Bot, SendHorizonal, ShieldAlert, UserRound } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../../lib/api";
import { bdt, type Doctor } from "../../lib/constants";
import { DoctorAvatar } from "../../components/DoctorCard";

type Msg = { from: "user" | "ai"; text: string };
type AiResult = {
  reply: string; department: string; urgency: string; doctors: Doctor[]; disclaimer: string;
};

const QUICK = [
  "I have chest pain and shortness of breath",
  "My child has a fever and cough",
  "Persistent knee joint pain",
  "Skin rash and itching for a week",
  "Frequent headaches and dizziness",
  "Back pain after lifting weights",
];

export default function AiPage() {
  const [messages, setMessages] = useState<Msg[]>([
    { from: "ai", text: "Hello, I'm the CareSync AI Health Assistant. Describe your symptoms or health question and I'll suggest the right department and matching specialists." },
  ]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AiResult | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send(message?: string) {
    const value = (message ?? text).trim();
    if (!value || busy) return;
    setMessages((m) => [...m, { from: "user", text: value }]);
    setText("");
    setBusy(true);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    try {
      const r = await apiFetch("/api/ai/chat", { method: "POST", body: JSON.stringify({ message: value }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { toast.error(d.error || "The assistant could not reply. Please try again."); return; }
      setMessages((m) => [...m, { from: "ai", text: d.reply }]);
      setResult(d);
    } catch {
      toast.error("Could not reach the AI service. Please check the API server and try again.");
    }
    setBusy(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <main className="page">
      <div className="container" style={{ padding: "44px 0 70px", maxWidth: 860 }}>
        <span className="eyebrow"><Bot size={15} /> CareSync AI Health Assistant</span>
        <h1 style={{ margin: "0 0 8px", fontSize: "clamp(28px,4vw,38px)" }}>Describe your symptoms, get oriented</h1>
        <p className="meta" style={{ marginTop: 0, fontSize: 16 }}>
          Instant triage guidance, a recommended department, and real specialists you can book next.
        </p>

        <div className="alert alert-info">
          <ShieldAlert size={19} style={{ flex: "none", marginTop: 1 }} />
          <span>AI recommendations are general information only and <b>do not replace professional medical advice, diagnosis or treatment</b>. Severe or sudden symptoms? Go to emergency care (Notaufnahme) or call <b>112</b>.</span>
        </div>

        <div className="chips">
          {QUICK.map((q) => (
            <button key={q} type="button" onClick={() => send(q)} disabled={busy}>{q}</button>
          ))}
        </div>

        <section className="card">
          <div className="chat" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.from === "user" ? "bubble-user" : "bubble-ai"}`}>
                <div style={{ display: "flex", gap: 7, alignItems: "center", fontSize: 12, fontWeight: 800, opacity: .75, marginBottom: 5 }}>
                  {m.from === "user" ? <UserRound size={13} /> : <Bot size={13} />}
                  {m.from === "user" ? "You" : "CareSync AI"}
                </div>
                {m.text}
              </div>
            ))}
            {busy && (
              <div className="bubble bubble-ai">
                <span className="typing"><span className="spinner" style={{ width: 15, height: 15 }} /> Thinking about the best department…</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <textarea
              className="input"
              rows={2}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe your symptoms or health question…"
              aria-label="Describe your symptoms"
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }}
            />
            <button className="btn btn-primary" disabled={busy || !text.trim()} type="submit" style={{ alignSelf: "flex-end" }}>
              <SendHorizonal size={18} /> Ask
            </button>
          </form>
        </section>

        {result && (
          <section className="card" style={{ marginTop: 22 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>Recommended: {result.department}</h3>
              <span className={`badge ${result.urgency.startsWith("Urgent") ? "badge-danger" : ""}`}>{result.urgency}</span>
            </div>
            {result.urgency.startsWith("Urgent") && (
              <div className="alert alert-error" style={{ marginTop: 14 }}>
                <AlertTriangle size={18} style={{ flex: "none" }} />
                <span>These symptoms may need urgent care. Please visit the nearest emergency department (Notaufnahme) or call 112 now — then book a follow-up with a {result.department} specialist.</span>
              </div>
            )}

            {result.doctors?.length ? (
              <>
                <h4 style={{ margin: "18px 0 10px" }}>Suggested {result.department} specialists</h4>
                <div className="grid2">
                  {result.doctors.map((d) => (
                    <div key={d._id} className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
                      <DoctorAvatar doctor={d} size={54} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <b>{d.name}</b>
                        <div className="meta">{d.location} · ★ {Number(d.rating || 0).toFixed(1)} · {bdt(d.fee)}</div>
                      </div>
                      <Link className="btn btn-primary btn-sm" href={`/doctors/${d.slug || d._id}`}>Book <ArrowRight size={14} /></Link>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="meta" style={{ marginTop: 12 }}>
                No verified {result.department} specialists are listed yet —{" "}
                <Link href={`/doctors?specialty=${encodeURIComponent(result.department)}`} style={{ color: "var(--brand)", fontWeight: 700 }}>browse the department</Link>{" "}
                or try Allgemeinmedizin for a first assessment.
              </p>
            )}
            <p className="meta" style={{ fontSize: 12.5, marginTop: 16 }}>{result.disclaimer}</p>
          </section>
        )}
      </div>
    </main>
  );
}
