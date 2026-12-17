"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

/** Stripe / gateway callbacks (/success, /fail, /cancel) land here and forward to the patient dashboard. */
export default function PaymentRedirect({ status }: { status: "success" | "fail" | "cancel" }) {
  const router = useRouter();
  useEffect(() => {
    const qs = window.location.search;
    router.replace(`/dashboard/patient?payment=${status}${qs.startsWith("?") ? `&${qs.slice(1)}` : ""}`);
  }, [router, status]);
  return (
    <main className="center-state">
      <Loader2 className="spinner" size={30} />
      <p>Confirming your payment…</p>
    </main>
  );
}
