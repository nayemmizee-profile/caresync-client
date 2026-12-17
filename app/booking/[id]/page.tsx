"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CalendarCheck2, CreditCard, Loader2, ShieldCheck, Video } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "../../../lib/auth-client";
import { apiFetch } from "../../../lib/api";
import { API_URL, bdt, type Doctor, type Slot } from "../../../lib/constants";
import { DoctorAvatar } from "../../../components/DoctorCard";

function BookingInner() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [pendingAppt, setPendingAppt] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [dr, sr] = await Promise.all([
          fetch(`${API_URL}/api/doctors/${id}`),
          fetch(`${API_URL}/api/slots?doctorId=${id}`),
        ]);
        if (dr.ok) setDoctor(await dr.json());
        if (sr.ok) {
          const list: Slot[] = await sr.json();
          setSlots(Array.isArray(list) ? list : []);
          const preset = searchParams.get("slot");
          const match = list.find((s) => s._id === preset);
          if (match) setSelected(match);
        }
      } catch {
        toast.error("Could not load booking page. Is the API server running?");
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function createAppointment() {
    if (!selected) { toast.error("Please choose a consultation slot first"); return null; }
    if (!session) {
      toast.info("Please log in to confirm your booking");
      router.push(`/login?next=${encodeURIComponent(`/booking/${id}`)}`);
      return null;
    }
    const r = await apiFetch("/api/appointments", {
      method: "POST",
      body: JSON.stringify({
        slotId: selected._id,
        doctorId: doctor?._id || id,
        reason,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      toast.error(data.error || "Booking failed — the slot may have just been taken.");
      return null;
    }
    return data;
  }

  async function payWithStripe(apptId: string) {
    const r = await apiFetch("/api/payments/checkout", {
      method: "POST",
      body: JSON.stringify({ appointmentId: apptId }),
    });
    const data = await r.json().catch(() => ({}));
    if (r.ok && data.url) {
      try { sessionStorage.setItem("caresync-pending-appt", apptId); } catch {}
      window.location.href = data.url;
      return "redirected";
    }
    if (data.code === "STRIPE_NOT_CONFIGURED") {
      setDemoMode(true);
      toast.info("Stripe keys are not configured yet — demo payment is available in this workspace.");
      return "demo";
    }
    toast.error(data.error || "Could not start secure payment. Please try again.");
    return "error";
  }

  async function payDemo(apptId: string) {
    setBusy(true);
    const r = await apiFetch("/api/payments/mock", {
      method: "POST",
      body: JSON.stringify({ appointmentId: apptId }),
    });
    setBusy(false);
    if (!r.ok) { toast.error("Demo payment failed. Please retry from your dashboard."); return; }
    toast.success("Appointment confirmed! Receipt saved in Payment History.");
    router.push("/dashboard/patient?payment=success");
  }

  async function confirm() {
    if (!selected) { toast.error("Please choose a consultation slot first"); return; }
    if (!session) {
      toast.info("Please log in to confirm your booking");
      router.push(`/login?next=${encodeURIComponent(`/booking/${id}`)}`);
      return;
    }
    setBusy(true);
    const appt = await createAppointment();
    if (!appt) { setBusy(false); return; }
    setPendingAppt(appt);
    const outcome = await payWithStripe(appt._id);
    setBusy(false);
    if (outcome === "error") router.push("/dashboard/patient");
    // "demo" keeps the user here to complete the demo payment; "redirected" navigates away
  }

  if (loading) {
    return <main className="center-state"><Loader2 className="spinner" size={30} /><p>Loading available slots…</p></main>;
  }
  if (!doctor) {
    return (
      <main className="page"><div className="container" style={{ padding: "70px 0" }}>
        <div className="empty"><h3>Doctor not found</h3><p>This specialist may have been removed.</p>
          <Link className="btn btn-primary" href="/doctors">Browse specialists</Link></div>
      </div></main>
    );
  }

  const byDate = slots.reduce<Record<string, Slot[]>>((acc, s) => { (acc[s.date] ||= []).push(s); return acc; }, {});

  return (
    <main className="page">
      <div className="container" style={{ padding: "40px 0 70px" }}>
        <h1 style={{ margin: "0 0 6px" }}>Book with {doctor.name}</h1>
        <p className="meta" style={{ marginTop: 0 }}>
          {doctor.specialty} · {doctor.location} · {doctor.clinic || ""}
        </p>

        <div className="grid2" style={{ alignItems: "start", marginTop: 22 }}>
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Choose a slot</h2>
            {slots.length === 0 ? (
              <p className="meta">No published slots yet. Please check back soon or browse other specialists.</p>
            ) : (
              Object.entries(byDate).map(([date, daySlots]) => (
                <div key={date} style={{ marginBottom: 18 }}>
                  <h4 style={{ margin: "0 0 10px" }}>
                    {new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                  </h4>
                  <div className="slot-list">
                    {daySlots.map((s) => (
                      <button
                        key={s._id}
                        type="button"
                        className={`slot-btn ${selected?._id === s._id ? "on" : ""}`}
                        onClick={() => setSelected(s)}
                      >
                        <b>{s.startTime} – {s.endTime}</b>
                        <div className="meta">{s.mode === "Online" ? <><Video size={13} /> Online video</> : s.mode} · {bdt(s.fee)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}

            <label className="field" style={{ marginTop: 20 }}>
              <span>Reason for visit / symptoms <span className="meta">(shared with your doctor)</span></span>
              <textarea className="input" rows={4} value={reason} onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly describe your health concern — helps the doctor prepare for your visit…" />
            </label>
          </section>

          <aside className="card" style={{ position: "sticky", top: 92 }}>
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 16 }}>
              <DoctorAvatar doctor={doctor} size={58} />
              <div>
                <b>{doctor.name}</b>
                <div className="meta">{doctor.specialty} · {doctor.location}</div>
              </div>
            </div>
            <div className="status-row"><span>Consultation fee</span><b>{bdt(selected?.fee ?? doctor.fee)}</b></div>
            <div className="status-row"><span>Platform fee</span><b>Free</b></div>
            <div className="status-row"><span>Slot</span><b>{selected ? `${selected.date} · ${selected.startTime}` : "Not selected"}</b></div>
            <div className="status-row"><span>Mode</span><b>{selected?.mode || "—"}</b></div>

            {!demoMode ? (
              <button className="btn btn-primary btn-block" disabled={busy || !selected} onClick={confirm} style={{ marginTop: 18 }}>
                {busy ? <><Loader2 className="spinner" size={17} /> Confirming…</> : <><CreditCard size={18} /> Confirm booking &amp; pay securely</>}
              </button>
            ) : (
              <button className="btn btn-teal btn-block" disabled={busy || !pendingAppt} onClick={() => pendingAppt && payDemo(pendingAppt._id)} style={{ marginTop: 18 }}>
                {busy ? <><Loader2 className="spinner" size={17} /> Processing…</> : "Complete demo payment"}
              </button>
            )}
            <p className="meta" style={{ fontSize: 13, marginTop: 12, display: "flex", gap: 7 }}>
              <ShieldCheck size={16} style={{ flex: "none", color: "var(--teal)" }} />
              Payments are processed by Stripe. Your appointment is confirmed instantly once payment succeeds.
            </p>
            {!session && (
              <p className="meta" style={{ fontSize: 13 }}>
                You will be asked to log in first — <Link href={`/login?next=${encodeURIComponent(`/booking/${id}`)}`} style={{ color: "var(--brand)", fontWeight: 700 }}>login here</Link>.
              </p>
            )}
            <Link className="btn btn-ghost btn-block" href={`/doctors/${doctor.slug || doctor._id}`}>
              <CalendarCheck2 size={17} /> View full profile
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<main className="center-state"><Loader2 className="spinner" size={30} /><p>Loading booking…</p></main>}>
      <BookingInner />
    </Suspense>
  );
}
