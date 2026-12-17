import Link from "next/link";
import { Search, ShieldCheck, CalendarCheck, CreditCard, Video } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

async function doctors() {
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/doctors?limit=6`, { cache: "no-store" });
    if (!r.ok) return [];
    return (await r.json()).items || [];
  } catch { return []; }
}

export default async function Home() {
  const items = await doctors();
  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div><h1>Expert care,<br/><span>wherever you are.</span></h1><p>Find verified specialists, choose a convenient consultation slot, and manage care in one secure place.</p>
              <div className="search"><Search size={20}/><input aria-label="Search" placeholder="Specialty or city"/><Link className="btn btn-primary" href="/doctors">Search</Link></div>
            </div>
            <div className="hero-card"><h3>Care at a glance</h3>{[["Verified specialists","128"],["Available today","42"],["Patient satisfaction","98.4%"]].map(([a,b]) => <div className="status-row" key={a}><span>{a}</span><b>{b}</b></div>)}</div>
          </div>
        </section>
        <section className="section"><div className="container"><div className="section-head"><div><h2>Featured specialists</h2><span className="meta">Verified professionals across leading departments</span></div><Link href="/doctors">View all</Link></div>
          <div className="grid">{items.map((d:any) => <article className="card doctor" key={d._id}><div className="avatar">{d.name?.replace("Dr. ","").charAt(0)}</div><strong>{d.name}</strong><span className="meta">{d.specialty} · {d.location}</span><div className="badges"><span className="badge"><ShieldCheck size={12}/> Verified</span><span className="badge">★ {d.rating}</span></div><Link className="btn btn-primary" href={`/doctors/${d.slug || d._id}`}>View profile</Link></article>)}</div>
        </div></section>
        <section className="section" style={{background:"#f6fafb"}}><div className="container"><div className="section-head"><h2>How CareSync works</h2></div><div className="grid">{[[Search,"Find a doctor"],[CalendarCheck,"Pick a slot"],[CreditCard,"Confirm payment"],[Video,"Get consultation"]].map(([Icon,label]:any,i) => <div className="card" key={label}><Icon/><h3>{i+1}. {label}</h3></div>)}</div></div></section>
      </main>
      <Footer />
    </>
  );
}
