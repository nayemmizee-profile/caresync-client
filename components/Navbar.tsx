"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock, ChevronDown, HeartPulse, LayoutDashboard, LogOut, Menu, Moon, Settings, Sun, X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "../lib/auth-client";
import { dashboardForRole, roleLabel } from "../lib/constants";

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);
  const toggle = () => {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try { localStorage.setItem("caresync-theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  };
  return { dark, toggle };
}

export default function Navbar() {
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const { dark, toggle } = useTheme();
  const router = useRouter();

  const user = (session as any)?.user as
    | { name?: string; email?: string; image?: string | null; role?: string }
    | undefined;
  const role = user?.role || "patient";
  const dash = dashboardForRole(role);
  const initial = (user?.name || "U").charAt(0).toUpperCase();

  async function logout() {
    await authClient.signOut();
    setOpen(false);
    toast.success("You have been logged out. See you soon!");
    router.push("/");
    router.refresh();
  }

  const links = [
    ["Home", "/"],
    ["Find Specialists", "/doctors"],
    ["Clinics & Departments", "/departments"],
    ["How It Works", "/how-it-works"],
    ["AI Health Assistant", "/ai"],
  ] as const;

  return (
    <header className="nav">
      <div className="container" style={{ width: "100%" }}>
        <div className="nav-inner">
          <Link href="/" className="brand">
            <span className="brandmark"><HeartPulse size={22} /></span>CareSync
          </Link>

          <nav className="navlinks" aria-label="Primary">
            {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>

          <div className="nav-actions">
            <button className="icon-btn" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <div className="dropdown-wrap">
                <button className="dropdown-btn" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}>
                  {user.image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img className="avatar-dot" src={user.image} alt="" />
                    : <span className="avatar-dot">{initial}</span>}
                  <span className="hide-sm" style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</span>
                  <ChevronDown size={16} />
                </button>
                {open && (
                  <>
                    <div style={{ position: "fixed", inset: 0, zIndex: 55 }} onClick={() => setOpen(false)} />
                    <div className="dropdown-menu" role="menu" style={{ zIndex: 60 }}>
                      <div className="dm-head">
                        <div style={{ fontWeight: 800 }}>{user.name}</div>
                        <div className="meta" style={{ fontSize: 13 }}>{user.email}</div>
                        <span className="badge" style={{ marginTop: 8 }}>{roleLabel(role)}</span>
                      </div>
                      <Link href={dash} onClick={() => setOpen(false)}><LayoutDashboard size={17} /> Dashboard</Link>
                      <Link href={role === "operator" ? "/dashboard/operator?tab=queue" : `${dash}?tab=appointments`} onClick={() => setOpen(false)}>
                        <CalendarClock size={17} /> {role === "operator" ? "Schedule Queue" : "My Appointments"}
                      </Link>
                      <Link href="/profile" onClick={() => setOpen(false)}><Settings size={17} /> Profile Settings</Link>
                      <button onClick={logout}><LogOut size={17} /> Logout</button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link className="btn btn-outline hide-sm" href="/login">Login</Link>
                <Link className="btn btn-primary" href="/register">Register</Link>
              </>
            )}

            <button className="icon-btn menu-toggle" onClick={() => setMobile((v) => !v)} aria-label="Toggle menu">
              {mobile ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobile && (
          <nav className="mobile-menu" aria-label="Mobile">
            {links.map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setMobile(false)}>{label}</Link>
            ))}
            <Link href="/about" onClick={() => setMobile(false)}>About Us</Link>
            <Link href="/contact" onClick={() => setMobile(false)}>Contact</Link>
            {user && <Link href="/profile" onClick={() => setMobile(false)}>Profile Settings</Link>}
            {!user && <Link href="/login" onClick={() => setMobile(false)}>Login</Link>}
          </nav>
        )}
      </div>
    </header>
  );
}
