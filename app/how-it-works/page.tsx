import Link from "next/link";
import {
  CalendarCheck2, CreditCard, Download, FileText, Search, ShieldCheck, Sparkles, Video,
} from "lucide-react";

const STEPS = [
  {
    icon: Search, title: "1 · Find a verified doctor",
    text: "Search by department, city, fee or rating. Every public profile shows the doctor's Approbation (medical licence, Ärztekammer) and a Verified badge only after an admin checks the licence — no anonymous listings.",
    tip: "Not sure where to start? Describe your symptoms to the AI Health Assistant and it will point you to the right department.",
  },
  {
    icon: CalendarCheck2, title: "2 · Pick a guaranteed slot",
    text: "Doctors publish in-person and online-video slots. The moment you book, that time locks for you — our server rejects any second booking for the same doctor, date and time, so your slot cannot be double-sold.",
    tip: "Add a short note about your symptoms when booking. Your doctor sees it before the visit and can prepare.",
  },
  {
    icon: CreditCard, title: "3 · Pay securely, get a receipt",
    text: "Confirm with Stripe checkout. Payment is recorded against your appointment with a transaction ID, and a downloadable PDF receipt (doctor registration number, fee breakdown, payment confirmation) lands in your Payment History.",
    tip: "If checkout is interrupted, your appointment stays safely 'Unpaid' — pay later from your dashboard, nothing is lost.",
  },
  {
    icon: Video, title: "4 · Consult & follow up",
    text: "Attend in person or join the video call at your slot time. Afterwards, the prescription and consultation notes appear in your dashboard, and you can rate the visit to help future patients.",
    tip: "Need to reschedule? Cancel a pending appointment from your dashboard and rebook a better time — free of charge.",
  },
];

export default function HowItWorksPage() {
  return (
    <main className="page">
      <div className="container" style={{ padding: "48px 0 70px" }}>
        <span className="eyebrow"><ShieldCheck size={15} /> How CareSync works</span>
        <h1 style={{ fontSize: "clamp(30px,4vw,40px)", margin: "0 0 8px" }}>From search to consultation in four steps</h1>
        <p className="meta" style={{ fontSize: 16, maxWidth: 780 }}>
          CareSync replaces phone queues and paper registers with verified profiles, locked slots and
          auditable payments — for patients and doctors alike.
        </p>

        <div style={{ display: "grid", gap: 20, marginTop: 34 }}>
          {STEPS.map(({ icon: Icon, title, text, tip }) => (
            <section className="card" key={title} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 22, alignItems: "start" }}>
              <div className="dept-icon" style={{ margin: 0, width: 60, height: 60 }}><Icon size={28} /></div>
              <div>
                <h2 style={{ margin: "6px 0 8px", fontSize: 22 }}>{title}</h2>
                <p className="meta" style={{ fontSize: 15.5, lineHeight: 1.75, margin: "0 0 10px" }}>{text}</p>
                <p style={{ margin: 0, display: "flex", gap: 8, fontSize: 14.5 }}>
                  <Sparkles size={17} style={{ color: "var(--teal)", flex: "none", marginTop: 1 }} />
                  <span><b>Tip:</b> {tip}</span>
                </p>
              </div>
            </section>
          ))}
        </div>

        <div className="grid2" style={{ marginTop: 28 }}>
          <section className="card">
            <h3 style={{ marginTop: 0, display: "flex", gap: 10, alignItems: "center" }}><FileText style={{ color: "var(--brand)" }} /> For doctors</h3>
            <p className="meta" style={{ lineHeight: 1.75 }}>
              Register as a Doctor/Operator, submit your profile for verification, then publish slots.
              Your patient queue, prescriptions and earnings analytics live in one dashboard — no more
              register books or phone-tag with reception.
            </p>
            <Link className="btn btn-outline btn-sm" href="/register?role=operator">Create a doctor account</Link>
          </section>
          <section className="card">
            <h3 style={{ marginTop: 0, display: "flex", gap: 10, alignItems: "center" }}><Download style={{ color: "var(--brand)" }} /> Receipts &amp; records</h3>
            <p className="meta" style={{ lineHeight: 1.75 }}>
              Every paid appointment generates a PDF invoice with the doctor&apos;s registration number and
              fee breakdown — ready for insurance claims or employer reimbursement. Prescriptions remain
              viewable in your dashboard after the visit.
            </p>
            <Link className="btn btn-outline btn-sm" href="/dashboard/patient">Open patient dashboard</Link>
          </section>
        </div>

        <div style={{ textAlign: "center", marginTop: 40 }}>
          <Link className="btn btn-primary" href="/doctors"><Search size={18} /> Find your specialist now</Link>
        </div>
      </div>
    </main>
  );
}
