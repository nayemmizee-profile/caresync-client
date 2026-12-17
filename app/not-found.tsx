import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="page">
      <div className="container" style={{ padding: "80px 0" }}>
        <div className="empty">
          <SearchX size={42} />
          <h2>Page not found</h2>
          <p>The page you are looking for may have moved, or the doctor profile is no longer available.</p>
          <div className="row-actions" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" href="/">Go home</Link>
            <Link className="btn btn-outline" href="/doctors">Find a specialist</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
