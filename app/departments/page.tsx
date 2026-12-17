import Link from "next/link";
import { ArrowRight, Baby, Bone, Brain, Building2, HeartPulse, Sparkles, Stethoscope } from "lucide-react";
import { API_URL, DEPARTMENTS, type Doctor } from "../../lib/constants";
import DoctorCard from "../../components/DoctorCard";

const ICONS: Record<string, typeof HeartPulse> = {
  Kardiologie: HeartPulse,
  Neurologie: Brain,
  Pädiatrie: Baby,
  Dermatologie: Sparkles,
  Orthopädie: Bone,
  Allgemeinmedizin: Stethoscope,
};

const DETAILS: Record<string, { services: string[]; note: string }> = {
  Kardiologie: {
    services: ["ECG & echocardiography review", "Hypertension & cholesterol management", "Heart-failure follow-up plans"],
    note: "Bring recent ECG/echo reports and your regular medicine list to your first visit.",
  },
  Neurologie: {
    services: ["Migraine & headache programs", "Epilepsy medicine review", "Stroke rehabilitation follow-up"],
    note: "Keep a symptom diary (sleep, triggers, duration) — it materially helps diagnosis.",
  },
  Pädiatrie: {
    services: ["Newborn & infant check-ups (U-Untersuchungen)", "Vaccination schedule planning", "Nutrition and growth monitoring"],
    note: "Carry your child's Impfpass (vaccination booklet); weight and height are recorded at every visit.",
  },
  Dermatologie: {
    services: ["Acne, eczema & allergy care", "Hair-loss assessment", "Fungal infection treatment"],
    note: "Avoid starting new creams 48 hours before your visit so the doctor sees your skin as-is.",
  },
  Orthopädie: {
    services: ["Joint-pain assessment", "Sports injury care", "Fracture follow-up & rehab plans"],
    note: "Bring X-rays/MRI discs if you have them; mention any physiotherapy already done.",
  },
  Allgemeinmedizin: {
    services: ["Fever & infection assessment", "Diabetes / thyroid follow-up", "Preventive health screening (Check-up 35)"],
    note: "A good first stop when symptoms are unclear — you will be referred onward if needed.",
  },
};

async function doctorsOf(specialty: string): Promise<Doctor[]> {
  try {
    const r = await fetch(`${API_URL}/api/doctors?specialty=${encodeURIComponent(specialty)}&limit=6`, { cache: "no-store" });
    if (!r.ok) return [];
    return (await r.json()).items || [];
  } catch { return []; }
}

export default async function DepartmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ specialty?: string }>;
}) {
  const { specialty } = await searchParams;
  const selected = specialty && DEPARTMENTS.some((d) => d.toLowerCase() === specialty.toLowerCase())
    ? DEPARTMENTS.find((d) => d.toLowerCase() === specialty.toLowerCase())!
    : null;
  const doctors = selected ? await doctorsOf(selected) : [];

  return (
    <main className="page">
      <div className="container" style={{ padding: "48px 0 70px" }}>
        <span className="eyebrow"><Building2 size={15} /> Clinics &amp; Departments</span>
        <h1 style={{ fontSize: "clamp(30px,4vw,40px)", margin: "0 0 8px" }}>Where care happens</h1>
        <p className="meta" style={{ fontSize: 16, maxWidth: 760 }}>
          Six core departments, each staffed by Approbation-verified specialists at partner clinics across
          Berlin, München, Hamburg, Köln, Frankfurt, Stuttgart and more. Select a department to see its doctors.
        </p>

        <div className="grid" style={{ marginTop: 30 }}>
          {DEPARTMENTS.map((dept) => {
            const Icon = ICONS[dept] || Stethoscope;
            const detail = DETAILS[dept];
            const isSel = selected === dept;
            return (
              <article className="card dept-card" key={dept} style={isSel ? { borderColor: "var(--brand)", borderWidth: 2 } : undefined}>
                <div className="dept-icon"><Icon size={26} /></div>
                <h3 style={{ margin: "0 0 8px" }}>{dept}</h3>
                <ul style={{ margin: "0 0 12px", paddingLeft: 18 }} className="meta">
                  {detail.services.map((s) => <li key={s}>{s}</li>)}
                </ul>
                <p className="meta" style={{ fontSize: 13.5, margin: "0 0 16px" }}>{detail.note}</p>
                <div className="row-actions">
                  <Link className="btn btn-primary btn-sm" href={`/departments?specialty=${encodeURIComponent(dept)}`}>
                    View department
                  </Link>
                  <Link className="btn btn-outline btn-sm" href={`/doctors?specialty=${encodeURIComponent(dept)}`}>
                    Book a doctor <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {selected && (
          <section style={{ marginTop: 44 }}>
            <div className="section-head">
              <div>
                <h2>{selected} specialists</h2>
                <span className="meta">Verified doctors with open booking slots</span>
              </div>
              <Link className="btn btn-outline" href={`/doctors?specialty=${encodeURIComponent(selected)}`}>See all in search <ArrowRight size={16} /></Link>
            </div>
            {doctors.length ? (
              <div className="grid">{doctors.map((d) => <DoctorCard key={d._id} doctor={d} />)}</div>
            ) : (
              <div className="empty">
                <Stethoscope size={36} />
                <p>No verified {selected} specialists yet — new profiles appear here after admin approval.</p>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
