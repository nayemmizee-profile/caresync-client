import Link from "next/link";
import { Award, Eye, HandHeart, HeartPulse, ShieldCheck, Target } from "lucide-react";

const TEAM = [
  { name: "Prof. Dr. med. Claudia Berger", role: "Clinical Advisory Lead · Kardiologie", initials: "CB", note: "22 years in tertiary cardiac care at Charité; leads CareSync's doctor verification standards." },
  { name: "Dr. med. Stefan Hoffmann", role: "Medical Standards Advisor · Innere Medizin", initials: "SH", note: "Former hospital medical director; oversees triage safety and escalation guidance." },
  { name: "Katrin Wolf", role: "Head of Patient Experience", initials: "KW", note: "Runs support operations, accessibility reviews and feedback loops with patients." },
  { name: "Jonas Weber", role: "Platform & Data Protection", initials: "JW", note: "Responsible for secure payments, audit logging and GDPR-by-design engineering." },
];

const PARTNERS = [
  ["Charité – Universitätsmedizin Berlin", "Berlin"],
  ["Vivantes Netzwerk für Gesundheit", "Berlin"],
  ["Helios Kliniken", "München · bundesweit"],
  ["Asklepios Kliniken Hamburg", "Hamburg"],
  ["Uniklinik Köln", "Köln"],
  ["Universitätsklinikum Frankfurt", "Frankfurt am Main"],
];

export default function AboutPage() {
  return (
    <main className="page">
      <div className="container" style={{ padding: "48px 0 70px" }}>
        <span className="eyebrow"><HeartPulse size={15} /> About CareSync</span>
        <h1 style={{ fontSize: "clamp(30px,4vw,42px)", margin: "0 0 14px", maxWidth: 760 }}>
          Healthcare access should not depend on your postcode — or your patience in a queue.
        </h1>
        <p className="meta" style={{ fontSize: 17, maxWidth: 820, lineHeight: 1.75 }}>
          CareSync was built to fix a familiar frustration: finding a verified specialist, understanding
          the fee before you travel, and knowing your slot is actually reserved. We combine verified
          doctor profiles, guaranteed booking slots, secure online payment and an AI-guided first step
          into one calm, transparent platform for patients across Germany.
        </p>

        <div className="grid2" style={{ marginTop: 36 }}>
          <section className="card">
            <div className="dept-icon"><Eye size={26} /></div>
            <h2 style={{ marginTop: 0 }}>Our vision</h2>
            <p className="meta" style={{ fontSize: 15.5, lineHeight: 1.75 }}>
              A Germany where every patient — in Berlin or a rural district in Brandenburg — can reach the right
              specialist at a fair, upfront price, with records that follow them from visit to visit.
            </p>
          </section>
          <section className="card">
            <div className="dept-icon"><Target size={26} /></div>
            <h2 style={{ marginTop: 0 }}>Our mission</h2>
            <p className="meta" style={{ fontSize: 15.5, lineHeight: 1.75 }}>
              Verify every doctor, guarantee every booked slot, protect every payment, and use
              intelligent triage to guide patients to the right department first — not the loudest ad.
            </p>
          </section>
        </div>

        <h2 style={{ margin: "52px 0 20px" }}>Healthcare advisory team</h2>
        <div className="grid4">
          {TEAM.map((m) => (
            <article className="card" key={m.name}>
              <span className="avatar-dot" style={{ width: 62, height: 62, fontSize: 22, marginBottom: 14 }}>{m.initials}</span>
              <h3 style={{ margin: "0 0 3px", fontSize: 17 }}>{m.name}</h3>
              <div className="meta" style={{ fontWeight: 700, marginBottom: 8 }}>{m.role}</div>
              <p className="meta" style={{ margin: 0 }}>{m.note}</p>
            </article>
          ))}
        </div>

        <div className="grid2" style={{ marginTop: 28, alignItems: "start" }}>
          <section className="card">
            <h3 style={{ marginTop: 0 }}>Partner medical centers</h3>
            {PARTNERS.map(([name, city]) => (
              <div className="status-row" key={name}><span>{name}</span><b className="meta">{city}</b></div>
            ))}
          </section>
          <section className="card">
            <h3 style={{ marginTop: 0, display: "flex", gap: 10, alignItems: "center" }}>
              <ShieldCheck style={{ color: "var(--brand)" }} /> Core clinical standards
            </h3>
            {[
              "Approbation (medical licence) verified via the Ärztekammer before a doctor can accept bookings",
              "No double-booking: slots lock the moment a consultation is confirmed",
              "Payments reconciled against transaction IDs before confirmation",
              "AI guidance always carries a safety disclaimer and emergency routing",
              "Prescriptions and notes stay attached to the patient's own history",
            ].map((s) => (
              <p key={s} style={{ display: "flex", gap: 10, margin: "10px 0" }}>
                <Award size={18} style={{ color: "var(--teal)", flex: "none", marginTop: 2 }} />
                <span>{s}</span>
              </p>
            ))}
          </section>
        </div>

        <div className="card" style={{ marginTop: 28, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap", background: "linear-gradient(120deg, var(--teal-soft), var(--surface))" }}>
          <HandHeart size={36} style={{ color: "var(--brand)" }} />
          <div style={{ flex: 1, minWidth: 240 }}>
            <h3 style={{ margin: "0 0 6px" }}>Are you a specialist?</h3>
            <p className="meta" style={{ margin: 0 }}>Create your profile, publish slots and manage your queue online. Verification usually completes within 24 hours.</p>
          </div>
          <Link className="btn btn-primary" href="/register?role=operator">Join CareSync as a doctor</Link>
        </div>
      </div>
    </main>
  );
}
