import { HeartPulse } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div><div className="brand" style={{color:"white"}}><HeartPulse/> CareSync</div><p><small>CareSync provides booking and educational support. It does not replace professional medical advice or emergency services.</small></p></div>
        <div><b>Explore</b><p><small>Find Specialists</small></p><p><small>Departments</small></p><p><small>How It Works</small></p></div>
        <div><b>Support</b><p><small>Contact</small></p><p><small>Privacy</small></p><p><small>Emergency: 999</small></p></div>
      </div>
      <div className="container" style={{marginTop:32}}><small>© 2026 CareSync. All rights reserved.</small></div>
    </footer>
  );
}
