"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "../lib/auth-client";
import { apiFetch } from "../lib/api";

export default function BookmarkButton({ doctorId, doctorName }: { doctorId: string; doctorName: string }) {
  const { data: session } = authClient.useSession();
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!session) return;
    apiFetch(`/api/bookmarks/check/${doctorId}`)
      .then((r) => (r.ok ? r.json() : { saved: false }))
      .then((d) => setSaved(Boolean(d.saved)))
      .catch(() => {});
  }, [doctorId, session]);

  async function toggle() {
    if (!session) {
      toast.info("Please log in to save specialists");
      router.push(`/login?next=${encodeURIComponent(`/doctors`)}`);
      return;
    }
    try {
      if (saved) {
        const r = await apiFetch(`/api/bookmarks/${doctorId}`, { method: "DELETE" });
        if (!r.ok) throw new Error("Could not remove");
        setSaved(false);
        toast.success(`${doctorName} removed from Saved Specialists`);
      } else {
        const r = await apiFetch(`/api/bookmarks`, {
          method: "POST",
          body: JSON.stringify({ doctorId }),
        });
        if (!r.ok) throw new Error("Could not save");
        setSaved(true);
        toast.success(`${doctorName} saved for quick booking`);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <button
      className="icon-btn"
      onClick={toggle}
      aria-label={saved ? `Remove ${doctorName} from saved` : `Save ${doctorName}`}
      title={saved ? "Saved" : "Save specialist"}
      style={saved ? { color: "var(--brand)", borderColor: "var(--brand)", background: "var(--teal-soft)" } : undefined}
    >
      <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
