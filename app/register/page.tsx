"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { authClient } from "../../lib/auth-client";

export default function Register() {
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [role,setRole]=useState("patient"); const [error,setError]=useState(""); const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault(); setError(""); if(password.length<6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)){setError("Password needs 6 characters and uppercase/lowercase letters");return;} const r=await authClient.signUp.email({email,password,name,role} as any); if(r.error)setError(r.error.message||"Unable to register"); else router.push(role==="operator"?"/dashboard/operator":"/dashboard/patient");}
  return <><Navbar/><main className="page"><form className="form" onSubmit={submit}><h1>Create account</h1>{error&&<p style={{color:"#b42318"}}>{error}</p>}<label>Full name</label><input value={name} onChange={e=>setName(e.target.value)} required/><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><label>Account role</label><select value={role} onChange={e=>setRole(e.target.value)}><option value="patient">Patient</option><option value="operator">Doctor / Operator</option></select><button className="btn btn-primary" style={{width:"100%"}}>Create account</button></form></main></>;
}
