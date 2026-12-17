"use client";
import { useState } from "react";
import Navbar from "../../components/Navbar";

export default function AIPage(){const [message,setMessage]=useState("");const [reply,setReply]=useState("");const [loading,setLoading]=useState(false);
 async function send(e:React.FormEvent){e.preventDefault();setLoading(true);const r=await fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000"}/api/ai/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message})});const d=await r.json();setReply(d.reply||d.error||"");setLoading(false);}
 return <><Navbar/><main className="page section"><div className="container" style={{maxWidth:760}}><h1>CareSync AI Health Assistant</h1><p className="meta">Educational triage guidance only—not a diagnosis or replacement for professional care.</p><form onSubmit={send} className="card"><textarea rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Describe your symptoms or health question..." /><button className="btn btn-primary" disabled={loading}>{loading?"Thinking…":"Ask assistant"}</button></form>{reply&&<div className="card" style={{marginTop:20}}>{reply}</div>}</div></main></>;
}
