"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, LogOut, Save } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "../../lib/auth-client";
import { dashboardForRole, roleLabel } from "../../lib/constants";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const user = (session as any)?.user;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  useEffect(() => {
    if (!isPending && !user) router.replace("/login?next=/profile");
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
      setImage(user.image || "");
    }
  }, [isPending, user, router]);

  async function uploadToImgbb(file: File) {
    if (!imgbbKey) { toast.info("Add NEXT_PUBLIC_IMGBB_API_KEY to enable direct upload — or paste an image URL below."); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const r = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`, { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok || !d?.data?.url) throw new Error(d?.error?.message || "Upload failed");
      setImage(d.data.url);
      toast.success("Image uploaded — save your profile to apply it.");
    } catch {
      toast.error("ImgBB upload failed. Please try a different image or paste a URL.");
    }
    setUploading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const r = await authClient.updateUser({ name, phone, bio, image: image || undefined } as any);
    setSaving(false);
    if ((r as any)?.error) {
      toast.error((r as any).error.message || "Could not update profile.");
      return;
    }
    toast.success("Profile updated successfully.");
    router.refresh();
  }

  async function logout() {
    await authClient.signOut();
    toast.success("Logged out. See you soon!");
    router.push("/");
  }

  if (isPending || !user) {
    return <main className="center-state"><Loader2 className="spinner" size={30} /><p>Loading your profile…</p></main>;
  }

  const role = user.role || "patient";

  return (
    <main className="page">
      <div className="container" style={{ padding: "44px 0 70px", maxWidth: 760 }}>
        <h1 style={{ margin: "0 0 4px" }}>Profile settings</h1>
        <p className="meta" style={{ marginTop: 0 }}>Signed in as <b>{user.email}</b></p>

        <form className="card" onSubmit={save}>
          <div style={{ display: "flex", gap: 18, alignItems: "center", marginBottom: 22, flexWrap: "wrap" }}>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="Profile" style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover" }} />
            ) : (
              <span className="avatar-dot avatar-lg">{(user.name || "U").charAt(0).toUpperCase()}</span>
            )}
            <div>
              <b style={{ fontSize: 18 }}>{name || user.name}</b>
              <div className="meta">{user.email}</div>
              <span className="badge" style={{ marginTop: 6 }}>{roleLabel(role)}</span>
            </div>
            <label className="btn btn-outline btn-sm" style={{ marginLeft: "auto", cursor: uploading ? "wait" : "pointer" }}>
              {uploading ? <><Loader2 className="spinner" size={15} /> Uploading…</> : <><ImagePlus size={16} /> Upload via ImgBB</>}
              <input type="file" accept="image/*" hidden disabled={uploading}
                onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadToImgbb(f); e.target.value = ""; }} />
            </label>
          </div>

          <div className="form-grid">
            <label className="field"><span>Full name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></label>
            <label className="field"><span>Phone number</span>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" /></label>
          </div>

          <label className="field"><span>Profile image URL</span>
            <input className="input" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://… (or upload above)" inputMode="url" /></label>

          <label className="field"><span>Bio</span>
            <textarea className="input" rows={4} value={bio} onChange={(e) => setBio(e.target.value)}
              placeholder={role === "operator" ? "Your practice summary, areas of expertise…" : "A short note about you and your health goals…"} /></label>

          <div className="row-actions">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? <><Loader2 className="spinner" size={17} /> Saving…</> : <><Save size={17} /> Save changes</>}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => router.push(dashboardForRole(role))}>
              Go to dashboard
            </button>
            <button type="button" className="btn btn-danger-outline" onClick={logout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
