import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarDays, Clock3, Languages, MapPin, Star, Video, Building2 } from "lucide-react";
import { API_URL, bdt, type Doctor, type Slot } from "../../../lib/constants";
import { DoctorAvatar } from "../../../components/DoctorCard";
import BookmarkButton from "../../../components/BookmarkButton";

async function getDoctor(id: string): Promise<Doctor | null> {
  try {
    const r = await fetch(`${API_URL}/api/doctors/${encodeURIComponent(id)}`, { cache: "no-store" });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

async function getSlots(id: string): Promise<Slot[]> {
  try {
    const r = await fetch(`${API_URL}/api/slots?doctorId=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!r.ok) return [];
    const data = await r.json();
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}

export default async function DoctorProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = await getDoctor(id);
  if (!doctor) notFound();
  const slots = await getSlots(doctor.slug || doctor._id);
  const byDate = slots.reduce<Record<string, Slot[]>>((acc, s) => {
    (acc[s.date] ||= []).push(s);
    return acc;
  }, {});

  return (
    <main className="page">
      <div className="container" style={{ padding: "36px 0 70px" }}>
        <Link href="/doctors" className="meta" style={{ display: "inline-flex", gap: 6, alignItems: "center", fontWeight: 700 }}>
          <ArrowLeft size={16} /> Back to specialists
        </Link>

        <div className="grid2" style={{ marginTop: 22, alignItems: "start" }}>
          <section className="card">
            <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
              <DoctorAvatar doctor={doctor} size={96} />
              <div>
                <h1 style={{ margin: "0 0 4px", fontSize: 28 }}>{doctor.name}</h1>
                <p className="meta" style={{ margin: 0 }}>
                  {doctor.specialty} · {doctor.experience || "Experienced specialist"}
                </p>
                <div className="badges" style={{ margin: "10px 0 0" }}>
                  {doctor.verified && <span className="badge"><BadgeCheck size={13} /> Verified by CareSync</span>}
                  {Number(doctor.rating) > 0 && (
                    <span className="badge badge-neutral">
                      <span className="star"><Star size={13} fill="currentColor" /></span>
                      {Number(doctor.rating).toFixed(1)} ({doctor.reviews || 0} reviews)
                    </span>
                  )}
                </div>
              </div>
              <span style={{ marginLeft: "auto" }}>
                <BookmarkButton doctorId={doctor._id} doctorName={doctor.name} />
              </span>
            </div>

            <dl style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 24px", margin: "26px 0 0" }}>
              <div>
                <dt className="meta">Consultation fee</dt>
                <dd style={{ margin: "2px 0 0", fontWeight: 800, fontSize: 20, color: "var(--brand)" }}>{bdt(doctor.fee)}</dd>
              </div>
              <div>
                <dt className="meta"><MapPin size={14} /> Location</dt>
                <dd style={{ margin: "2px 0 0", fontWeight: 700 }}>{doctor.location}</dd>
              </div>
              <div>
                <dt className="meta"><Building2 size={14} /> Clinic / Hospital</dt>
                <dd style={{ margin: "2px 0 0", fontWeight: 700 }}>{doctor.clinic || "—"}</dd>
              </div>
              <div>
                <dt className="meta">Approbation (Ärztekammer)</dt>
                <dd style={{ margin: "2px 0 0", fontWeight: 700 }}>{doctor.license || "On file"}</dd>
              </div>
              <div>
                <dt className="meta"><Languages size={14} /> Languages</dt>
                <dd style={{ margin: "2px 0 0", fontWeight: 700 }}>{(doctor.languages || ["Deutsch", "English"]).join(", ")}</dd>
              </div>
              <div>
                <dt className="meta"><Video size={14} /> Consultation modes</dt>
                <dd style={{ margin: "2px 0 0", fontWeight: 700 }}>In-person &amp; Online video</dd>
              </div>
            </dl>

            {doctor.bio && (
              <>
                <h3 style={{ margin: "28px 0 8px" }}>About {doctor.name.replace("Dr. ", "Dr. ")}</h3>
                <p className="meta" style={{ fontSize: 15.5, lineHeight: 1.75, margin: 0 }}>{doctor.bio}</p>
              </>
            )}
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0, display: "flex", gap: 10, alignItems: "center" }}>
              <CalendarDays size={22} style={{ color: "var(--brand)" }} /> Available slots
            </h2>
            {Object.keys(byDate).length === 0 ? (
              <p className="meta">
                No upcoming slots are published yet. Please check back soon, or explore
                other <Link href={`/doctors?specialty=${encodeURIComponent(doctor.specialty)}`} style={{ color: "var(--brand)", fontWeight: 700 }}>{doctor.specialty}</Link> specialists.
              </p>
            ) : (
              Object.entries(byDate).slice(0, 5).map(([date, daySlots]) => (
                <div key={date} style={{ marginBottom: 18 }}>
                  <h4 style={{ margin: "0 0 10px", display: "flex", gap: 8, alignItems: "center" }}>
                    <Clock3 size={16} style={{ color: "var(--brand)" }} />
                    {new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                  </h4>
                  <div className="slot-list">
                    {daySlots.map((s) => (
                      <Link key={s._id} href={`/booking/${doctor.slug || doctor._id}?slot=${s._id}`} className="slot-btn" style={{ textDecoration: "none" }}>
                        <b>{s.startTime} – {s.endTime}</b>
                        <div className="meta">{s.mode} · {bdt(s.fee)}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))
            )}
            <Link className="btn btn-teal btn-block" href={`/booking/${doctor.slug || doctor._id}`} style={{ marginTop: 8 }}>
              Book an appointment
            </Link>
            <p className="meta" style={{ fontSize: 13, marginTop: 12 }}>
              Secure payment via Stripe. Free cancellation of pending appointments from your dashboard.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
