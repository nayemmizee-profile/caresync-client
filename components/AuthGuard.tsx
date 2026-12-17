"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "../lib/auth-client";
import { dashboardForRole } from "../lib/constants";

/**
 * Guards a dashboard page: redirects to /login when signed out, and to the
 * user's own dashboard when the role does not match.
 */
export default function AuthGuard({ role, children }: { role: "patient" | "operator" | "admin"; children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const user = (session as any)?.user;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    const myRole = user.role || "patient";
    if (myRole !== role) router.replace(dashboardForRole(myRole));
  }, [isPending, user, role, router]);

  if (isPending || !user || (user.role || "patient") !== role) {
    return (
      <main className="center-state">
        <Loader2 className="spinner" size={28} />
        <p>Checking your session…</p>
      </main>
    );
  }
  return <>{children}</>;
}
