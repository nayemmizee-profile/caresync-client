"use client";

import { useState } from "react";
import { Loader2, Mail, MapPin, Phone, Send, Siren } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../../lib/api";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await apiFetch("/api/contact", { method: "POST", body: JSON.stringify(form) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { toast.error(d.error || "Could not send your message. Please try again."); return; }
    setSent(true);
    setForm({ name: "", email: "", subject: "", message: "" });
    toast.success("Support ticket submitted — we reply within one working day.");
  }

  return (
    <main className="page">
      <div className="container" style={{ padding: "48px 0 70px" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: "clamp(30px,4vw,40px)" }}>Contact &amp; support</h1>
        <p className="meta" style={{ marginTop: 0, fontSize: 16 }}>
          Questions about a booking, payment or doctor verification? Send a ticket — an admin reviews every message.
        </p>

        <div className="grid4" style={{ margin: "28px 0" }}>
          <div className="card">
            <div className="dept-icon"><Phone size={24} /></div>
            <h3 style={{ marginTop: 0 }}>Support hotline</h3>
            <p className="meta" style={{ margin: 0 }}>+49 30 9050 0000<br />Mon–Fri, 9am–6pm</p>
          </div>
          <div className="card">
            <div className="dept-icon"><Mail size={24} /></div>
            <h3 style={{ marginTop: 0 }}>Email us</h3>
            <p className="meta" style={{ margin: 0 }}>support@caresync.com<br />careers@caresync.com</p>
          </div>
          <div className="card">
            <div className="dept-icon"><MapPin size={24} /></div>
            <h3 style={{ marginTop: 0 }}>Head office</h3>
            <p className="meta" style={{ margin: 0 }}>Friedrichstraße 100<br />10117 Berlin, Germany</p>
          </div>
          <div className="card" style={{ borderColor: "var(--danger)" }}>
            <div className="dept-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}><Siren size={24} /></div>
            <h3 style={{ marginTop: 0 }}>Emergency</h3>
            <p className="meta" style={{ margin: 0 }}>Life-threatening emergency?<br />
              <b style={{ color: "var(--danger)", fontSize: 18 }}>Dial 112</b> or go to the nearest Notaufnahme (emergency department).</p>
          </div>
        </div>

        <div className="grid2" style={{ alignItems: "start" }}>
          <form className="card" onSubmit={submit}>
            <h2 style={{ marginTop: 0 }}>Send a support ticket</h2>
            {sent && (
              <div className="alert alert-success">Thank you — your ticket has been received. Our team will reply to your email within one working day.</div>
            )}
            <div className="form-grid">
              <label className="field"><span>Your name</span>
                <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Full name" /></label>
              <label className="field"><span>Email</span>
                <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="you@example.com" /></label>
            </div>
            <label className="field"><span>Subject</span>
              <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required placeholder="e.g. Payment taken twice for appointment" /></label>
            <label className="field"><span>Message</span>
              <textarea className="input" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required
                placeholder="Include your booking date, doctor name and transaction ID if the issue is about a payment…" /></label>
            <button className="btn btn-primary" disabled={busy}>
              {busy ? <><Loader2 className="spinner" size={17} /> Sending…</> : <><Send size={17} /> Submit ticket</>}
            </button>
          </form>

          <div>
            <iframe
              className="map-frame"
              title="CareSync head office map — Friedrichstraße, Berlin"
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=13.3700%2C52.5000%2C13.4400%2C52.5400&layer=mapnik&marker=52.5200%2C13.4050"
            />
            <div className="card" style={{ marginTop: 18 }}>
              <h3 style={{ marginTop: 0 }}>Before you write…</h3>
              <p className="meta" style={{ margin: 0, lineHeight: 1.75 }}>
                <b>Payment issues:</b> download your PDF receipt from Payment History — it contains the
                transaction ID our team needs.<br />
                <b>Booking changes:</b> pending appointments can be cancelled instantly from your dashboard.<br />
                <b>Medical urgency:</b> this form is not monitored for emergencies — always dial 112 first.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
