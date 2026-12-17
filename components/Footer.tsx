import Link from "next/link";
import { Facebook, HeartPulse, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";

function XLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ color: "white" }}>
              <span className="brandmark"><HeartPulse size={22} /></span>CareSync
            </div>
            <p style={{ marginTop: 14 }}>
              <small>
                CareSync connects patients with verified specialists for in-person and online
                consultations. Our AI assistant provides general information only — it never
                replaces professional medical advice, diagnosis or emergency care.
              </small>
            </p>
            <p><small><Phone size={13} style={{ verticalAlign: -2 }} /> Support: +880 1700-000000 · Emergency: 999</small></p>
            <p><small><Mail size={13} style={{ verticalAlign: -2 }} /> support@caresync.com</small></p>
            <p><small><MapPin size={13} style={{ verticalAlign: -2 }} /> House 12, Road 5, Dhanmondi, Dhaka 1205</small></p>
            <div className="socials">
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="CareSync on X"><XLogo /></a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="CareSync on Facebook"><Facebook size={17} /></a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="CareSync on Instagram"><Instagram size={17} /></a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="CareSync on YouTube"><Youtube size={18} /></a>
            </div>
          </div>

          <div>
            <h4>Explore</h4>
            <Link href="/">Home</Link>
            <Link href="/doctors">Find Specialists</Link>
            <Link href="/departments">Clinics &amp; Departments</Link>
            <Link href="/how-it-works">How It Works</Link>
            <Link href="/ai">AI Health Assistant</Link>
          </div>

          <div>
            <h4>CareSync</h4>
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact &amp; Support</Link>
            <Link href="/register">Register as Patient</Link>
            <Link href="/register?role=operator">Join as a Doctor</Link>
            <Link href="/login">Sign In</Link>
          </div>

          <div>
            <h4>Your care</h4>
            <Link href="/dashboard/patient">My Appointments</Link>
            <Link href="/profile">Profile Settings</Link>
            <Link href="/doctors">Book a Consultation</Link>
            <Link href="/departments?specialty=Cardiology">Cardiology</Link>
            <Link href="/departments?specialty=Pediatrics">Pediatrics</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <small>© 2026 CareSync. All rights reserved.</small>
          <small>Health disclaimer: In a life-threatening emergency, call 999 or go to the nearest hospital immediately.</small>
        </div>
      </div>
    </footer>
  );
}
