"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BadgeCheck, CalendarClock, CalendarPlus, ClipboardList, Loader2, PieChart, Star, Trash2, UserRound,
} from "lucide-react";
import { toast } from "sonner";
import AuthGuard from "../../../components/AuthGuard";
import { apiFetch } from "../../../lib/api";
import { CITIES, DEPARTMENTS, appointmentStatusClass, bdt, type Appointment, type Doctor, type Slot } from "../../../lib/constants";

type Analytics = {
  doctor?: any;
  totalAppointments: number; completed: number; upcoming: number; cancelled: number;
  revenue: number; averageRating: number;
  monthly: { month: string; appointments: number; revenue: number }[];
};

const emptyProfile = {
  name: "", specialty: "Allgemeinmedizin", location: "Berlin", fee: "", clinic: "",
  license: "", experience: "", bio: "", image: "",
};

function OperatorInner() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"queue" | "slots" | "profile" | "analytics">(
    params.get("tab") === "queue" ? "queue" : "profile"
  );
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Doctor | null>(null);
  const [profileForm, setProfileForm] = useState({ ...emptyProfile });
  const [savingProfile, setSavingProfile] = useState(false);

  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotForm, setSlotForm] = useState({ date: "", startTime: "10:00", endTime: "10:30", fee: "", mode: "Online" });
  const [creatingSlot, setCreatingSlot] = useState(false);

  const [queue, setQueue] = useState<Appointment[]>([]);
  const [rxDraft, setRxDraft] = useState<Record<string, string>>({});
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  const load = useCallback(async () => {
    const [prof, mySlots, appts, stats] = await Promise.all([
      apiFetch("/api/doctors/mine").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      apiFetch("/api/slots/mine").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch("/api/appointments").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch("/api/analytics/operator").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    setProfile(prof || null);
    if (prof) {
      setProfileForm({
        name: prof.name || "", specialty: prof.specialty || "Allgemeinmedizin",
        location: prof.location || "Berlin", fee: String(prof.fee || ""),
        clinic: prof.clinic || "", license: prof.license || "",
        experience: prof.experience || "", bio: prof.bio || "", image: prof.image || "",
      });
    }
    setSlots(Array.isArray(mySlots) ? mySlots : []);
    setQueue(Array.isArray(appts) ? appts : []);
    setAnalytics(stats || null);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const payload = { ...profileForm, fee: Number(profileForm.fee) };
    const r = profile
      ? await apiFetch(`/api/doctors/${profile._id}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiFetch("/api/doctors", { method: "POST", body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({}));
    setSavingProfile(false);
    if (!r.ok) { toast.error(d.error || "Could not save profile"); return; }
    toast.success(profile ? "Profile updated." : "Specialist profile submitted for admin verification.");
    load();
  }

  async function createSlot(e: React.FormEvent) {
    e.preventDefault();
    setCreatingSlot(true);
    const r = await apiFetch("/api/slots", {
      method: "POST",
      body: JSON.stringify({ ...slotForm, fee: slotForm.fee ? Number(slotForm.fee) : undefined }),
    });
    const d = await r.json().catch(() => ({}));
    setCreatingSlot(false);
    if (!r.ok) { toast.error(d.error || "Could not create slot"); return; }
    toast.success("Consultation slot published.");
    load();
  }

  async function deleteSlot(id: string) {
    const r = await apiFetch(`/api/slots/${id}`, { method: "DELETE" });
    if (r.ok) { toast.success("Slot removed."); load(); }
    else toast.error("Could not remove slot.");
  }

  async function setStatus(appt: Appointment, status: string, extra: Record<string, any> = {}) {
    const r = await apiFetch(`/api/appointments/${appt._id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, ...extra }),
    });
    if (r.ok) { toast.success(`Appointment marked ${status}.`); load(); }
    else {
      const d = await r.json().catch(() => ({}));
      toast.error(d.error || "Could not update appointment.");
    }
  }

  const maxMonthly = Math.max(1, ...((analytics?.monthly || []).map((m) => m.appointments)));

  return (
    <main className="page">
      <div className="container" style={{ padding: "40px 0 70px" }}>
        <div className="page-head" style={{ paddingTop: 0 }}>
          <h1>Specialist dashboard</h1>
          <p className="meta" style={{ margin: 0 }}>
            {profile
              ? <>{profile.name} · {profile.specialty} · {profile.location} {profile.verified && <span className="badge" style={{ marginLeft: 6 }}><BadgeCheck size={12} /> Verified</span>}
                {profile.status === "pending" && <span className="badge badge-warn" style={{ marginLeft: 6 }}>Verification pending</span>}
                {profile.status === "suspended" && <span className="badge badge-danger" style={{ marginLeft: 6 }}>Suspended</span>}</>
              : "Create your specialist profile to start receiving bookings."}
          </p>
        </div>

        <div className="tabs" role="tablist">
          <button className={tab === "profile" ? "on" : ""} onClick={() => setTab("profile")}><UserRound size={17} /> My Profile</button>
          <button className={tab === "slots" ? "on" : ""} onClick={() => setTab("slots")}><CalendarPlus size={17} /> Slots ({slots.length})</button>
          <button className={tab === "queue" ? "on" : ""} onClick={() => setTab("queue")}><ClipboardList size={17} /> Patient Queue ({queue.length})</button>
          <button className={tab === "analytics" ? "on" : ""} onClick={() => setTab("analytics")}><PieChart size={17} /> Analytics &amp; Earnings</button>
        </div>

        {loading ? (
          <div className="center-state"><Loader2 className="spinner" size={30} /><p>Loading your dashboard…</p></div>
        ) : tab === "profile" ? (
          <form className="card" style={{ maxWidth: 760 }} onSubmit={saveProfile}>
            <h2 style={{ marginTop: 0 }}>{profile ? "Edit specialist profile" : "Create specialist profile"}</h2>
            <p className="meta">
              New profiles start as <b>pending</b>. An admin reviews your Approbation (medical licence), then you appear in public search with a Verified badge.
            </p>
            <div className="form-grid">
              <label className="field"><span>Full name</span>
                <input className="input" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} required placeholder="Dr. Your Name" /></label>
              <label className="field"><span>Department / specialty</span>
                <select className="input" value={profileForm.specialty} onChange={(e) => setProfileForm({ ...profileForm, specialty: e.target.value })}>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select></label>
              <label className="field"><span>City</span>
                <select className="input" value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}>
                  {CITIES.map((c) => <option key={c}>{c}</option>)}
                </select></label>
              <label className="field"><span>Consultation fee (€)</span>
                <input className="input" type="number" min="1" value={profileForm.fee} onChange={(e) => setProfileForm({ ...profileForm, fee: e.target.value })} required /></label>
              <label className="field"><span>Clinic / hospital</span>
                <input className="input" value={profileForm.clinic} onChange={(e) => setProfileForm({ ...profileForm, clinic: e.target.value })} placeholder="e.g. Square Hospital, Panthapath" /></label>
              <label className="field"><span>Approbation / Ärztekammer no.</span>
                <input className="input" value={profileForm.license} onChange={(e) => setProfileForm({ ...profileForm, license: e.target.value })} placeholder="e.g. Ärztekammer Berlin, Nr. 12345" /></label>
              <label className="field"><span>Experience</span>
                <input className="input" value={profileForm.experience} onChange={(e) => setProfileForm({ ...profileForm, experience: e.target.value })} placeholder="e.g. 8 years" /></label>
              <label className="field"><span>Profile photo URL (optional)</span>
                <input className="input" value={profileForm.image} onChange={(e) => setProfileForm({ ...profileForm, image: e.target.value })} placeholder="https://…" /></label>
            </div>
            <label className="field"><span>Professional bio</span>
              <textarea className="input" rows={4} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Specialisation areas, notable training, consultation style…" /></label>
            <button className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? <><Loader2 className="spinner" size={17} /> Saving…</> : profile ? "Save changes" : "Submit for verification"}
            </button>
          </form>
        ) : tab === "slots" ? (
          <div className="grid2" style={{ alignItems: "start" }}>
            <form className="card" onSubmit={createSlot}>
              <h2 style={{ marginTop: 0 }}>Create consultation slot</h2>
              <p className="meta">Your name, clinic and profile are attached automatically from your session. Overlapping times are blocked.</p>
              <div className="form-grid">
                <label className="field"><span>Date</span>
                  <input className="input" type="date" value={slotForm.date} onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })} required /></label>
                <label className="field"><span>Mode</span>
                  <select className="input" value={slotForm.mode} onChange={(e) => setSlotForm({ ...slotForm, mode: e.target.value })}>
                    <option>Online</option><option>In-Person</option>
                  </select></label>
                <label className="field"><span>Start time</span>
                  <input className="input" type="time" value={slotForm.startTime} onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })} required /></label>
                <label className="field"><span>End time</span>
                  <input className="input" type="time" value={slotForm.endTime} onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })} required /></label>
                <label className="field"><span>Fee (€) — blank uses profile fee</span>
                  <input className="input" type="number" min="1" value={slotForm.fee} onChange={(e) => setSlotForm({ ...slotForm, fee: e.target.value })} placeholder={profile ? String(profile.fee) : ""} /></label>
              </div>
              <button className="btn btn-primary" disabled={creatingSlot || !profile}>
                {creatingSlot ? <><Loader2 className="spinner" size={17} /> Creating…</> : <><CalendarPlus size={17} /> Create slot</>}
              </button>
              {!profile && <p className="meta" style={{ marginTop: 10 }}>Create your specialist profile first (My Profile tab).</p>}
            </form>

            <div className="card">
              <h2 style={{ marginTop: 0 }}>My slots</h2>
              {slots.length === 0 ? (
                <p className="meta">No slots yet. Patients will see your published slots on your profile page.</p>
              ) : (
                <div style={{ display: "grid", gap: 10 }}>
                  {slots.map((s) => (
                    <div key={s._id} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 14px" }}>
                      <div>
                        <b>{s.date}</b> · {s.startTime}–{s.endTime}
                        <div className="meta">{s.mode} · {bdt(s.fee)}{s.active === false ? " · paused" : ""}</div>
                      </div>
                      <button className="btn btn-danger-outline btn-sm" onClick={() => deleteSlot(s._id)}><Trash2 size={15} /> Delete</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : tab === "queue" ? (
          queue.length === 0 ? (
            <div className="empty"><CalendarClock size={38} /><h3>Queue is empty</h3><p>Patient bookings for your slots will appear here.</p></div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Patient</th><th>When</th><th>Issue / notes</th><th>Status</th><th>Payment</th><th>Actions</th></tr></thead>
                <tbody>
                  {queue.map((a) => (
                    <tr key={a._id}>
                      <td><b>{a.patientName}</b></td>
                      <td>{a.date}<br /><span className="meta">{a.startTime}–{a.endTime} · {a.mode}</span></td>
                      <td style={{ maxWidth: 260 }}>
                        {a.reason ? <span>“{a.reason}”</span> : <span className="meta">No note provided</span>}
                        {a.rating ? <div className="meta" style={{ marginTop: 4 }}>Rated <span className="star"><Star size={13} fill="currentColor" /></span> {a.rating}/5</div> : null}
                        <details className="rx">
                          <summary>Prescription</summary>
                          <textarea className="input" rows={3} style={{ marginTop: 8 }}
                            placeholder="Write prescription / consultation notes…"
                            value={rxDraft[a._id] ?? (a.prescription || "")}
                            onChange={(e) => setRxDraft((d) => ({ ...d, [a._id]: e.target.value }))} />
                          <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}
                            onClick={() => setStatus(a, a.status, { prescription: rxDraft[a._id] ?? a.prescription ?? "" })}>
                            Issue prescription
                          </button>
                          {a.prescription && <p className="meta" style={{ whiteSpace: "pre-wrap", marginTop: 8 }}>{a.prescription}</p>}
                        </details>
                      </td>
                      <td><span className={appointmentStatusClass(a.status)}>{a.status}</span></td>
                      <td><span className={a.paymentStatus === "Paid" ? "badge" : "badge badge-warn"}>{a.paymentStatus}</span></td>
                      <td>
                        <div className="row-actions">
                          {a.status === "Pending" || a.status === "Confirmed" ? (
                            <button className="btn btn-outline btn-sm" onClick={() => setStatus(a, "In-Progress")}>Start visit</button>
                          ) : null}
                          {a.status === "In-Progress" ? (
                            <button className="btn btn-teal btn-sm" onClick={() => setStatus(a, "Completed", { prescription: rxDraft[a._id] ?? a.prescription ?? "" })}>Complete</button>
                          ) : null}
                          {a.status !== "Completed" && a.status !== "Cancelled" ? (
                            <button className="btn btn-danger-outline btn-sm" onClick={() => setStatus(a, "Cancelled")}>Cancel</button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div>
            <div className="stat-grid">
              {[
                ["Total appointments", analytics?.totalAppointments ?? 0],
                ["Revenue earned (€)", (analytics?.revenue ?? 0).toLocaleString("de-DE")],
                ["Upcoming visits", analytics?.upcoming ?? 0],
                ["Average rating", analytics ? `${analytics.averageRating}/5` : "—"],
              ].map(([label, value]) => (
                <div className="stat-card" key={label as string}><span className="meta">{label}</span><b>{value}</b></div>
              ))}
            </div>
            <div className="grid2">
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Appointments per month</h3>
                {(analytics?.monthly || []).length === 0 ? (
                  <p className="meta">No appointment history yet — your monthly volume will chart here.</p>
                ) : (
                  <div className="bar-chart">
                    {analytics!.monthly.map((m) => (
                      <div className="bar-col" key={m.month}>
                        <small>{m.appointments}</small>
                        <div className="bar" style={{ height: `${Math.max(6, (m.appointments / maxMonthly) * 120)}px` }} />
                        <small>{m.month.slice(2)}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Visit outcomes</h3>
                <div className="status-row"><span>Completed</span><b>{analytics?.completed ?? 0}</b></div>
                <div className="status-row"><span>Upcoming / in progress</span><b>{analytics?.upcoming ?? 0}</b></div>
                <div className="status-row"><span>Cancelled</span><b>{analytics?.cancelled ?? 0}</b></div>
                <div className="status-row"><span>Revenue this period</span><b>{bdt(analytics?.revenue)}</b></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function OperatorDashboard() {
  return (
    <AuthGuard role="operator">
      <Suspense fallback={<main className="center-state"><Loader2 className="spinner" size={30} /></main>}>
        <OperatorInner />
      </Suspense>
    </AuthGuard>
  );
}
