"use client";
import { useEffect,useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "../../../components/Navbar";

export default function Booking(){const {id}=useParams<{id:string}>();const [slots,setSlots]=useState<any[]>([]);const [selected,setSelected]=useState<any>();const [toast,setToast]=useState("");
 useEffect(()=>{fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/slots?doctorId=${id}`).then(r=>r.json()).then(d=>setSlots(Array.isArray(d)?d:[]))},[id]);
 async function book(){if(!selected)return; const r=await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/appointments`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({doctorId:id,slotId:selected._id,date:selected.date,startTime:selected.startTime,endTime:selected.endTime,mode:selected.mode})});const d=await r.json();if(r.ok){setToast("Appointment booked successfully");await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/payments/mock`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({appointmentId:d._id,amount:selected.fee,doctorId:id})});}else setToast(d.error||"Booking failed");}
 return <><Navbar/><main className="page section"><div className="container"><h1>Choose a consultation slot</h1><div className="grid">{slots.map(s=><button key={s._id} className="card" onClick={()=>setSelected(s)} style={{textAlign:"left",border:selected?._id===s._id?"2px solid #19a7a0":"1px solid #dce8ec"}}><b>{s.date}</b><p>{s.startTime}–{s.endTime}</p><p>{s.mode} · ৳{s.fee}</p></button>)}</div>{slots.length===0&&<p>No published slots yet.</p>}<button className="btn btn-primary" onClick={book} style={{marginTop:24}}>Confirm booking & payment</button></div></main>{toast&&<div className="toast">{toast}</div>}</>;
}
