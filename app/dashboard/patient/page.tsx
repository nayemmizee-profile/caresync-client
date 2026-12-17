"use client";
import {useEffect,useState} from "react";
import Navbar from "../../../components/Navbar";
export default function PatientDashboard(){const [appointments,setAppointments]=useState<any[]>([]);async function load(){const r=await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/appointments`,{credentials:"include"});if(r.ok)setAppointments(await r.json());}useEffect(()=>{load()},[]);async function cancel(id:string){await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/appointments/${id}/cancel`,{method:"PATCH",credentials:"include"});load();}
 return <><Navbar/><main className="page section"><div className="container"><h1>Patient dashboard</h1><h2>My appointments</h2><div className="grid">{appointments.map(a=><div className="card" key={a._id}><b>{a.date} · {a.startTime}</b><p>Status: {a.status}</p><p>Payment: {a.paymentStatus}</p>{a.status==="Pending"&&<button className="btn btn-outline" onClick={()=>cancel(a._id)}>Cancel appointment</button>}</div>)}</div>{appointments.length===0&&<p>No appointments found.</p>}</div></main></>;
}
