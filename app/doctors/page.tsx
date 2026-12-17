"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function Doctors() {
  const [items,setItems]=useState<any[]>([]); const [specialty,setSpecialty]=useState(""); const [location,setLocation]=useState(""); const [minFee,setMinFee]=useState("");
  async function load(){const p=new URLSearchParams(); if(specialty)p.set("specialty",specialty); if(location)p.set("location",location); if(minFee)p.set("minFee",minFee); const r=await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/doctors?${p}`); if(r.ok)setItems((await r.json()).items||[]);}
  useEffect(()=>{load()},[]);
  return <><Navbar/><main className="page section"><div className="container"><h1>Find specialists</h1><div className="card" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:24}}><input placeholder="Department" value={specialty} onChange={e=>setSpecialty(e.target.value)}/><input placeholder="City" value={location} onChange={e=>setLocation(e.target.value)}/><input placeholder="Minimum fee" type="number" value={minFee} onChange={e=>setMinFee(e.target.value)}/><button className="btn btn-primary" onClick={load}>Search</button></div><div className="grid">{items.map(d=><article className="card doctor" key={d._id}><div className="avatar">{d.name?.replace("Dr. ","").charAt(0)}</div><strong>{d.name}</strong><span className="meta">{d.specialty} · {d.location} · ৳{d.fee}</span><div className="badges"><span className="badge">★ {d.rating}</span><span className="badge">Verified</span></div><Link className="btn btn-primary" href={`/doctors/${d.slug||d._id}`}>View profile</Link></article>)}</div></div></main><Footer/></>;
}
