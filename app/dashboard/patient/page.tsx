"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck, Bookmark, CalendarClock, CreditCard, Download, Loader2, ReceiptText, Stethoscope, Star, Trash2, X,
} from "lucide-react";
import { toast } from "sonner";
import AuthGuard from "../../../components/AuthGuard";
import DoctorCard from "../../../components/DoctorCard";
import { apiFetch } from "../../../lib/api";
import { downloadReceipt } from "../../../lib/pdf";
import {
  appointmentStatusClass, bdt, type Appointment, type Doctor, type Transaction,
} from "../../../lib/constants";

function Stars({ value, onPick }: { value: number; onPick?: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <span className="stars" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" className={n <= (hover || value) ? "on" : ""} aria-label={`Rate ${n} stars`}
          onClick={() => onPick?.(n)} onMouseEnter={() => setHover(n)}>
          <Star size={20} fill="currentColor" />
        </button>
      ))}
    </span>
  );
}

function PatientInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [tab, setTab] = useState<"appointments" | "payments" | "saved">("appointments");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [saved, setSaved] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const handledPayment = useRef(false);

  const load = useCallback(async () => {
    const [a, p, s] = await Promise.all([
      apiFetch("/api/appointments").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch("/api/payments/mine").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch("/api/bookmarks").then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ]);
    setAppointments(Array.isArray(a) ? a : []);
    setTransactions(Array.isArray(p) ? p : []);
    setSaved(Array.isArray(s) ? s : []);
    setLoading(false);
  }, []);

  // Stripe return handling: ?payment=success&session_id=…
  useEffect(() => {
    if (handledPayment.current) return;
    const payment = params.get("payment");
    const sessionId = params.get("session_id");
    if (!payment) { load(); return; }
    handledPayment.current = true;
    (async () => {
      if (payment === "success" && sessionId) {
        const r = await apiFetch(`/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`);
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.status === "Paid") toast.success("Payment successful — your appointment is confirmed.");
        else toast.error("Payment could not be verified yet. Check Payment History or contact support.");
      } else if (payment === "success") {
        toast.success("Payment successful — your appointment is confirmed.");
      } else if (payment === "cancel") {
        toast.warning("Payment cancelled — your appointment stays unpaid. You can pay anytime from here.");
      } else if (payment === "fail") {
        toast.error("Payment failed. Please try again.");
      }
      router.replace("/dashboard/patient", { scroll: false });
      load();
    })();
  }, [params, load, router]);

  async function payNow(appt: Appointment) {
    const r = await apiFetch("/api/payments/checkout", { method: "POST", body: JSON.stringify({ appointmentId: appt._id }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.url) { window.location.href = d.url; return; }
    if (d.code === "STRIPE_NOT_CONFIGURED") {
      toast.info("Stripe is not configured here — completing demo payment instead.");
      const m = await apiFetch("/api/payments/mock", { method: "POST", body: JSON.stringify({ appointmentId: appt._id }) });
      if (m.ok) { toast.success("Demo payment successful — appointment confirmed."); load(); }
      else toast.error("Payment failed. Please try again.");
      return;
    }
    toast.error(d.error || "Could not start payment.");
  }

  async function cancel(id: string) {
    const r = await apiFetch(`/api/appointments/${id}/cancel`, { method: "PATCH" });
    if (r.ok) { toast.success("Appointment cancelled."); setConfirmCancelId(null); load(); }
    else {
      const d = await r.json().catch(() => ({}));
      toast.error(d.error || "Could not cancel this appointment.");
    }
  }

  async function rate(apptId: string) {
    const value = ratings[apptId];
    if (!value) { toast.info("Tap the stars to choose a rating first."); return; }
    const r = await apiFetch(`/api/appointments/${apptId}/rating`, { method: "POST", body: JSON.stringify({ rating: value }) });
    if (r.ok) { toast.success("Thank you — rating submitted."); load(); }
    else toast.error("Could not submit rating.");
  }

  async function removeSaved(doctorId: string) {
    await apiFetch(`/api/bookmarks/${doctorId}`, { method: "DELETE" });
    toast.success("Removed from Saved Specialists.");
    load();
  }

  const txFor = (apptId: string) => transactions.find((t) => t.appointmentId === apptId && t.status === "Paid");

  return (
    <main className="page">
      <div className="container" style={{ padding: "40px 0 70px" }}>
        <div className="page-head" style={{ paddingTop: 0 }}>
          <h1>Patient dashboard</h1>
          <p className="meta" style={{ margin: 0 }}>Your appointments, payments and saved specialists.</p>
        </div>

        <div className="tabs" role="tablist">
          <button className={tab === "appointments" ? "on" : ""} onClick={() => setTab("appointments")}><CalendarClock size={17} /> My Appointments</button>
          <button className={tab === "payments" ? "on" : ""} onClick={() => setTab("payments")}><CreditCard size={17} /> Payment History</button>
          <button className={tab === "saved" ? "on" : ""} onClick={() => setTab("saved")}><Bookmark size={17} /> Saved Specialists ({saved.length})</button>
        </div>

        {loading ? (
          <div className="center-state"><Loader2 className="spinner" size={30} /><p>Loading your dashboard…</p></div>
        ) : tab === "appointments" ? (
          appointments.length === 0 ? (
            <div className="empty">
              <CalendarClock size={38} />
              <h3>No appointments yet</h3>
              <p>Find a verified specialist and book your first consultation.</p>
              <Link className="btn btn-primary" href="/doctors">Find a specialist</Link>
            </div>
          ) : (
            <div className="grid">
              {appointments.map((a) => (
                <article className="card" key={a._id} style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "start" }}>
                    <div>
                      <b style={{ fontSize: 17 }}>{a.doctorName}</b>
                      <div className="meta">{a.specialty} · {a.mode}</div>
                    </div>
                    <span className={appointmentStatusClass(a.status)}>{a.status}</span>
                  </div>
                  <p className="meta" style={{ margin: "12px 0 4px" }}>
                    {a.date} · {a.startTime} – {a.endTime}<br />
                    Fee {bdt(a.fee)} · Payment: <b style={{ color: a.paymentStatus === "Paid" ? "var(--success)" : "var(--warn)" }}>{a.paymentStatus}</b>
                  </p>
                  {a.reason && <p className="meta" style={{ margin: "2px 0" }}>“{a.reason}”</p>}
                  {a.prescription && (
                    <details className="rx">
                      <summary>Prescription / notes</summary>
                      <p className="meta" style={{ whiteSpace: "pre-wrap" }}>{a.prescription}</p>
                    </details>
                  )}

                  <div style={{ marginTop: "auto", paddingTop: 16 }}>
                    {a.status === "Completed" && !a.rating && (
                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
                        <span className="meta">Rate visit:</span>
                        <Stars value={ratings[a._id] || 0} onPick={(n) => setRatings((r) => ({ ...r, [a._id]: n }))} />
                        <button className="btn btn-outline btn-sm" onClick={() => rate(a._id)}>Submit</button>
                      </div>
                    )}
                    {a.rating ? (
                      <p className="meta" style={{ marginBottom: 10 }}>Your rating: <span className="star"><Star size={14} fill="currentColor" /></span> {a.rating}/5</p>
                    ) : null}

                    <div className="row-actions">
                      {a.paymentStatus !== "Paid" && a.status !== "Cancelled" && (
                        <button className="btn btn-teal btn-sm" onClick={() => payNow(a)}><CreditCard size={15} /> Pay {bdt(a.fee)}</button>
                      )}
                      {a.paymentStatus === "Paid" && (
                        <button className="btn btn-outline btn-sm" onClick={() => downloadReceipt({ appointment: a, tx: txFor(a._id) })}>
                          <Download size={15} /> Receipt PDF
                        </button>
                      )}
                      {a.status !== "Cancelled" && a.status !== "Completed" && (
                        confirmCancelId === a._id ? (
                          <>
                            <button className="btn btn-danger btn-sm" onClick={() => cancel(a._id)}>Yes, cancel</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmCancelId(null)}><X size={15} /> Keep</button>
                          </>
                        ) : (
                          <button className="btn btn-danger-outline btn-sm" onClick={() => setConfirmCancelId(a._id)}>Cancel</button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : tab === "payments" ? (
          transactions.length === 0 ? (
            <div className="empty">
              <ReceiptText size={38} />
              <h3>No payments yet</h3>
              <p>Completed payments and downloadable receipts will appear here.</p>
            </div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Transaction</th><th>Appointment</th><th>Amount</th><th>Gateway</th><th>Status</th><th>Date</th><th /></tr></thead>
                <tbody>
                  {transactions.map((tx) => {
                    const appt = appointments.find((x) => x._id === tx.appointmentId);
                    return (
                      <tr key={tx._id}>
                        <td><code style={{ fontSize: 13 }}>{tx.transactionId}</code></td>
                        <td>{tx.appointment?.doctorName || appt?.doctorName || "—"}
                          <div className="meta">{tx.appointment?.date || appt?.date || ""} {tx.appointment?.startTime || appt?.startTime || ""}</div>
                        </td>
                        <td><b>{bdt(tx.amount)}</b></td>
                        <td>{tx.gateway === "stripe" ? "Stripe" : tx.gateway === "demo" ? "Demo" : tx.gateway || "—"}</td>
                        <td><span className={tx.status === "Paid" ? "badge" : "badge badge-warn"}>{tx.status}</span></td>
                        <td className="meta">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString("en-GB") : "—"}</td>
                        <td>
                          {tx.status === "Paid" && (
                            <button className="btn btn-outline btn-sm" onClick={() => downloadReceipt({ appointment: appt || null, tx })}>
                              <Download size={14} /> PDF
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          saved.length === 0 ? (
            <div className="empty">
              <Bookmark size={38} />
              <h3>No saved specialists yet</h3>
              <p>Tap the bookmark icon on any doctor card to save them here for quick booking.</p>
              <Link className="btn btn-primary" href="/doctors">Find a specialist</Link>
            </div>
          ) : (
            <div className="grid">
              {saved.map((d) => (
                <div key={d._id} style={{ position: "relative" }}>
                  <DoctorCard doctor={d} />
                  <button className="btn btn-danger-outline btn-sm" style={{ position: "absolute", top: 12, right: 12 }}
                    onClick={() => removeSaved(d._id)} aria-label={`Remove ${d.name}`}>
                    <Trash2 size={14} /> Remove
                  </button>
                  <span className="badge" style={{ position: "absolute", top: 12, left: 12 }}><BadgeCheck size={12} /> Saved</span>
                </div>
              ))}
            </div>
          )
        )}

        <p className="meta" style={{ marginTop: 30, display: "flex", gap: 8, alignItems: "center" }}>
          <Stethoscope size={16} style={{ color: "var(--brand)" }} />
          Need a new consultation? <Link href="/doctors" style={{ color: "var(--brand)", fontWeight: 700 }}>Browse all specialists</Link>
        </p>
      </div>
    </main>
  );
}

export default function PatientDashboard() {
  return (
    <AuthGuard role="patient">
      <Suspense fallback={<main className="center-state"><Loader2 className="spinner" size={30} /></main>}>
        <PatientInner />
      </Suspense>
    </AuthGuard>
  );
}
