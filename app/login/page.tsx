"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { authClient } from "../../lib/auth-client";

export default function Login() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault(); setError(""); const r=await authClient.signIn.email({email,password}); if(r.error)setError(r.error.message||"Unable to login"); else router.push("/dashboard/patient");}
  return <><Navbar/><main className="page"><form className="form" onSubmit={submit}><h1>Welcome back</h1>{error&&<p style={{color:"#b42318"}}>{error}</p>}<label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="btn btn-primary" style={{width:"100%"}}>Login</button><p>New to CareSync? <a href="/register" style={{color:"#176b87"}}>Create account</a></p></form></main></>;
}
