"use client";

import Link from "next/link";
import { HeartPulse, LogOut, UserRound } from "lucide-react";
import { authClient } from "../lib/auth-client";

export default function Navbar() {
  const { data: session } = authClient.useSession();
  return (
    <nav className="nav">
      <div className="container nav-inner">
        <Link href="/" className="brand"><span className="brandmark"><HeartPulse size={22}/></span>CareSync</Link>
        <div className="navlinks">
          <Link href="/">Home</Link><Link href="/doctors">Find Specialists</Link><Link href="/departments">Departments</Link><Link href="/how-it-works">How It Works</Link><Link href="/ai">AI Health Assistant</Link>
        </div>
        {session ? (
          <div className="nav-actions"><Link className="btn btn-outline" href="/dashboard/patient"><UserRound size={16}/> {session.user.name}</Link><button className="btn" onClick={() => authClient.signOut()}><LogOut size={16}/></button></div>
        ) : (
          <div className="nav-actions"><Link className="btn btn-outline" href="/login">Login</Link><Link className="btn btn-primary" href="/register">Register</Link></div>
        )}
      </div>
    </nav>
  );
}
