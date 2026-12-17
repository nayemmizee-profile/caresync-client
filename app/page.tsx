import Link from "next/link";
import {
  ArrowRight, Baby, Bone, Brain, CalendarCheck2, CreditCard, HeartPulse, Search, ShieldCheck, Sparkles, Stethoscope, Video,
} from "lucide-react";
import { API_URL, DEPARTMENTS, type Doctor } from "../lib/constants";
import DoctorCard from "../components/DoctorCard";
import Testimonials from "../components/Testimonials";

async function featuredDoctors(): Promise<Doctor[]> {
  try {
    const r = await fetch(`${API_URL}/api/doctors?limit=6&sort=rating`, { cache: "no-store" });
    if (!r.ok) return [];
    return (await r.json()).items || [];
  } catch {
    return [];
  }
}

const DEPT_ICONS: Record<string, typeof HeartPulse> = {
  Cardiology: HeartPulse,
  Neurology: Brain,
  Pediatrics: Baby,
  Dermatology: Sparkles,
  Orthopedics: Bone,
  "General Medicine": Stethoscope,
};
const DEPT_BLURB: Record<string, string> = {
  Cardiology: "Heart health, BP, ECG & preventive cardiac care",
  Neurology: "Migraine, epilepsy, stroke recovery & nerve care",
  Pediatrics: "Newborn care, vaccination & child development",
  Dermatology: "Skin, hair, allergy & chronic skin conditions",
  Orthopedics: "Joint pain, sports injury & fracture follow-up",
  "General Medicine": "Fever, diabetes follow-up & family medicine",
};

export default async function Home() {
  const doctors = await featuredDoctors();

  return (
    <main>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow"><ShieldCheck size={15} /> Verified specialists · Secure payments</span>
            <h1>Expert care,<br /><span>wherever you are.</span></h1>
            <p>
              Find a verified specialist near you, pick a consultation slot that fits your day,
              pay securely online and meet in person or by video — all in one place.
            </p>
            <form className="searchbar" action="/doctors" method="get" role="search">
              <Search size={20} style={{ color: "var(--brand)", flex: "none" }} />
              <input name="search" placeholder="Search by specialty, doctor or city — e.g. Cardiology, Dhaka" aria-label="Search specialists" />
              <button className="btn btn-primary" type="submit">Search</button>
            </form>
            <p className="meta" style={{ marginTop: 14, fontSize: 13.5 }}>
              Popular:{" "}
              <Link href="/doctors?specialty=Cardiology" style={{ color: "var(--brand)", fontWeight: 700 }}>Cardiology</Link>{" · "}
              <Link href="/doctors?specialty=Pediatrics" style={{ color: "var(--brand)", fontWeight: 700 }}>Pediatrics</Link>{" · "}
              <Link href="/ai" style={{ color: "var(--brand)", fontWeight: 700 }}>Not sure? Ask the AI assistant</Link>
            </p>
          </div>

          <div className="hero-card">
            <h3>Care at a glance</h3>
            <p className="meta" style={{ marginTop: 0 }}>Live platform snapshot</p>
            {[
              ["Verified specialists", "120+"],
              ["Consultations completed", "10,000+"],
              ["Patient satisfaction", "98.4%"],
              ["Average wait for online slot", "Under 2 hours"],
            ].map(([label, value]) => (
              <div className="status-row" key={label}><span>{label}</span><b>{value}</b></div>
            ))}
            <Link className="btn btn-teal btn-block" href="/doctors" style={{ marginTop: 18 }}>
              Browse specialists <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured specialists */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Featured specialists</h2>
              <span className="meta">Top-rated verified doctors, fetched live from the platform</span>
            </div>
            <Link className="btn btn-outline" href="/doctors">View all specialists <ArrowRight size={16} /></Link>
          </div>
          {doctors.length ? (
            <div className="grid">
              {doctors.map((d) => <DoctorCard key={d._id} doctor={d} />)}
            </div>
          ) : (
            <div className="empty">
              <Stethoscope size={36} />
              <p>No specialists published yet. Run the seed endpoint (POST /api/admin/seed) or register as a doctor to create the first profile.</p>
            </div>
          )}
        </div>
      </section>

      {/* Departments */}
      <section className="section section-cream">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Browse by department</h2>
              <span className="meta">Choose a specialty to see verified doctors and open slots</span>
            </div>
            <Link className="btn btn-outline" href="/departments">All clinics &amp; departments</Link>
          </div>
          <div className="grid">
            {DEPARTMENTS.map((dept) => {
              const Icon = DEPT_ICONS[dept] || Stethoscope;
              return (
                <Link key={dept} href={`/doctors?specialty=${encodeURIComponent(dept)}`} className="card dept-card">
                  <div className="dept-icon"><Icon size={26} /></div>
                  <h3 style={{ margin: "0 0 6px" }}>{dept}</h3>
                  <p className="meta" style={{ margin: 0 }}>{DEPT_BLURB[dept]}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>How CareSync works</h2>
              <span className="meta">Four simple steps from search to consultation</span>
            </div>
            <Link className="btn btn-outline" href="/how-it-works">See the full guide</Link>
          </div>
          <div className="grid4">
            {[
              [Search, "Find a doctor", "Search by specialty, city, fee or rating and compare verified profiles."],
              [CalendarCheck2, "Pick a slot", "Choose an in-person or online time that suits your schedule."],
              [CreditCard, "Instant payment", "Confirm your booking with secure Stripe checkout — receipt by email and PDF."],
              [Video, "Get consultation", "Meet your doctor in person or on video, and download your prescription notes."],
            ].map(([Icon, title, text]: any, i: number) => (
              <div className="card" key={title}>
                <div className="step-num">{i + 1}</div>
                <Icon size={26} style={{ color: "var(--brand)", marginBottom: 8 }} />
                <h3 style={{ margin: "0 0 8px" }}>{title}</h3>
                <p className="meta" style={{ margin: 0 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust metrics */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="metrics">
            <div><b>10,000+</b><span>Consultations booked</span></div>
            <div><b>98.4%</b><span>Patient satisfaction</span></div>
            <div><b>120+</b><span>Verified specialists</span></div>
            <div><b>64</b><span>Districts covered</span></div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section section-cream">
        <div className="container">
          <div className="section-head" style={{ justifyContent: "center", textAlign: "center" }}>
            <div>
              <h2>Trusted by patients across Bangladesh</h2>
              <span className="meta">Real experiences with booking, payment and follow-up care</span>
            </div>
          </div>
          <Testimonials />
        </div>
      </section>

      {/* AI CTA */}
      <section className="section">
        <div className="container">
          <div className="card" style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 24, alignItems: "center", background: "linear-gradient(120deg, var(--teal-soft), var(--surface))" }}>
            <div>
              <h2 style={{ margin: "0 0 8px" }}>Not sure which doctor you need?</h2>
              <p className="meta" style={{ margin: 0, fontSize: 16 }}>
                Describe your symptoms to the CareSync AI Health Assistant. It suggests the right
                department and shows matching specialists — with clear safety guidance.
              </p>
            </div>
            <Link className="btn btn-primary" href="/ai"><Sparkles size={18} /> Ask the AI assistant</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
