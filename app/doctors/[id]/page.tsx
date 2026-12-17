import Navbar from "../../../components/Navbar";
import Link from "next/link";

export default async function DoctorProfile({params}:{params:Promise<{id:string}>}) {
  const { id } = await params;
  const r=await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/doctors/${id}`,{cache:"no-store"});
  if(!r.ok) return <><Navbar/><main className="page section"><div className="container">Doctor not found.</div></main></>;
  const d=await r.json();
  return <><Navbar/><main className="page section"><div className="container"><div className="card" style={{maxWidth:720}}><div className="avatar">{d.name?.replace("Dr. ","").charAt(0)}</div><h1>{d.name}</h1><p>{d.specialty} · {d.location} · {d.experience}</p><p>Consultation fee: ৳{d.fee}</p><Link className="btn btn-primary" href={`/booking/${d.slug||d._id}`}>Book appointment</Link></div></div></main></>;
}
