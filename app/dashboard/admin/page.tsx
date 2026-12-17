"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck, Ban, ClipboardCheck, CreditCard, Loader2, Mail, ShieldAlert, Users,
} from "lucide-react";
import { toast } from "sonner";
import AuthGuard from "../../../components/AuthGuard";
import { apiFetch } from "../../../lib/api";
import { bdt, type Doctor } from "../../../lib/constants";

type AdminAnalytics = {
  totalRevenue: number; totalTransactions: number; totalUsers: number;
  totalDoctors: number; totalAppointments: number;
  appointmentsByStatus: Record<string, number>;
  topSpecialties: { specialty: string; count: number; avgRating: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
};

function AdminInner() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminAnalytics | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [tab, setTab] = useState<"overview" | "doctors" | "users" | "payments" | "messages">("overview");

  const load = useCallback(async () => {
    const [s, d, u, t, m] = await Promise.all([
      apiFetch("/api/analytics/admin").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      apiFetch("/api/admin/doctors").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch("/api/admin/users").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch("/api/admin/transactions").then((r) => (r.ok ? r.json() : [])).catch(() => []),
      apiFetch("/api/admin/messages").then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ]);
    setStats(s || null);
    setDoctors(Array.isArray(d) ? d : []);
    setUsers(Array.isArray(u) ? u : []);
    setTransactions(Array.isArray(t) ? t : []);
    setMessages(Array.isArray(m) ? m : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function patchDoctor(id: string, body: Record<string, any>, okMsg: string) {
    const r = await apiFetch(`/api/admin/doctors/${id}`, { method: "PATCH", body: JSON.stringify(body) });
    if (r.ok) { toast.success(okMsg); load(); }
    else toast.error("Update failed.");
  }

  async function patchUserRole(id: string, role: string) {
    const r = await apiFetch(`/api/admin/users/${id}`, { method: "PATCH", body: JSON.stringify({ role }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { toast.success("User role updated."); load(); }
    else toast.error(d.error || "Could not update role.");
  }

  const pending = doctors.filter((d) => d.status === "pending");
  const maxRevenue = Math.max(1, ...(stats?.monthlyRevenue || []).map((m) => m.revenue));

  if (loading) {
    return <main className="center-state"><Loader2 className="spinner" size={30} /><p>Loading admin panel…</p></main>;
  }

  return (
    <main className="page">
      <div className="container" style={{ padding: "40px 0 70px" }}>
        <div className="page-head" style={{ paddingTop: 0 }}>
          <h1>Admin dashboard</h1>
          <p className="meta" style={{ margin: 0 }}>Platform verification, users, payments and support.</p>
        </div>

        <div className="stat-grid">
          {[
            ["Total platform revenue", bdt(stats?.totalRevenue), <CreditCard key="i" size={22} />],
            ["Registered users", stats?.totalUsers ?? 0, <Users key="i" size={22} />],
            ["Specialists", stats?.totalDoctors ?? 0, <ClipboardCheck key="i" size={22} />],
            ["Pending verifications", pending.length, <ShieldAlert key="i" size={22} />],
          ].map(([label, value, icon]: any) => (
            <div className="stat-card" key={label}>
              <div className="stat-icon">{icon}</div>
              <span className="meta">{label}</span><b>{value}</b>
            </div>
          ))}
        </div>

        <div className="tabs" role="tablist">
          <button className={tab === "overview" ? "on" : ""} onClick={() => setTab("overview")}>Overview</button>
          <button className={tab === "doctors" ? "on" : ""} onClick={() => setTab("doctors")}>
            Doctor Verification {pending.length > 0 && <span className="badge badge-warn">{pending.length}</span>}
          </button>
          <button className={tab === "users" ? "on" : ""} onClick={() => setTab("users")}>Users</button>
          <button className={tab === "payments" ? "on" : ""} onClick={() => setTab("payments")}>Transaction Audit</button>
          <button className={tab === "messages" ? "on" : ""} onClick={() => setTab("messages")}>Support Messages ({messages.length})</button>
        </div>

        {tab === "overview" && (
          <div className="grid2" style={{ alignItems: "start" }}>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Monthly revenue</h3>
              {(stats?.monthlyRevenue || []).length === 0 ? (
                <p className="meta">No paid transactions yet. Revenue will chart here once patients pay.</p>
              ) : (
                <div className="bar-chart">
                  {stats!.monthlyRevenue.map((m) => (
                    <div className="bar-col" key={m.month}>
                      <small>{bdt(m.revenue).replace(" €", "")}</small>
                      <div className="bar" style={{ height: `${Math.max(6, (m.revenue / maxRevenue) * 120)}px` }} />
                      <small>{m.month.slice(2)}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Top specialties</h3>
              {(stats?.topSpecialties || []).length === 0 ? (
                <p className="meta">No verified specialists yet.</p>
              ) : stats!.topSpecialties.map((s) => (
                <div className="status-row" key={s.specialty}>
                  <span>{s.specialty}</span>
                  <b>{s.count} doctors · ★ {s.avgRating || 0}</b>
                </div>
              ))}
              <h3 style={{ margin: "22px 0 8px" }}>Appointments by status</h3>
              {stats && Object.entries(stats.appointmentsByStatus).map(([k, v]) => (
                <div className="status-row" key={k}><span>{k}</span><b>{v}</b></div>
              ))}
              <div className="status-row"><span>Total appointments</span><b>{stats?.totalAppointments ?? 0}</b></div>
              <div className="status-row"><span>Paid transactions</span><b>{stats?.totalTransactions ?? 0}</b></div>
            </div>
          </div>
        )}

        {tab === "doctors" && (
          doctors.length === 0 ? (
            <div className="empty"><ClipboardCheck size={38} /><h3>No doctor profiles yet</h3><p>New applications and seeded doctors will appear here.</p></div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Doctor</th><th>Specialty / City</th><th>Approbation</th><th>Status</th><th>Verified</th><th>Actions</th></tr></thead>
                <tbody>
                  {doctors.map((d) => (
                    <tr key={d._id}>
                      <td><b>{d.name}</b><div className="meta">{d.clinic || "—"}</div></td>
                      <td>{d.specialty}<div className="meta">{d.location} · {bdt(d.fee)}</div></td>
                      <td>{d.license || "—"}</td>
                      <td>
                        <span className={d.status === "approved" ? "badge" : d.status === "pending" ? "badge badge-warn" : "badge badge-danger"}>{d.status || "pending"}</span>
                      </td>
                      <td>{d.verified ? <span className="badge"><BadgeCheck size={13} /> Yes</span> : <span className="badge badge-neutral">No</span>}</td>
                      <td>
                        <div className="row-actions">
                          {!(d.verified && d.status === "approved") && (
                            <button className="btn btn-teal btn-sm" onClick={() => patchDoctor(d._id, { verified: true, status: "approved" }, `${d.name} approved & verified.`)}>Approve</button>
                          )}
                          {d.status !== "rejected" && (
                            <button className="btn btn-danger-outline btn-sm" onClick={() => patchDoctor(d._id, { status: "rejected" }, `${d.name} rejected.`)}>Reject</button>
                          )}
                          {d.status === "approved" ? (
                            <button className="btn btn-danger-outline btn-sm" onClick={() => patchDoctor(d._id, { status: "suspended" }, `${d.name} suspended.`)}><Ban size={14} /> Suspend</button>
                          ) : d.status === "suspended" ? (
                            <button className="btn btn-outline btn-sm" onClick={() => patchDoctor(d._id, { status: "approved", verified: true }, `${d.name} reactivated.`)}>Reactivate</button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {tab === "users" && (
          users.length === 0 ? (
            <div className="empty"><Users size={38} /><h3>No users found</h3><p>Users are stored by BetterAuth. Make sure client and server share the same MongoDB database (Atlas URI + db name), then register accounts.</p></div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Change role</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td><b>{u.name}</b></td>
                      <td>{u.email}</td>
                      <td><span className="badge">{u.role || "patient"}</span></td>
                      <td className="meta">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-GB") : "—"}</td>
                      <td>
                        <select className="input" style={{ width: 180, padding: "8px 10px" }} value={u.role || "patient"}
                          onChange={(e) => patchUserRole(u._id, e.target.value)} aria-label={`Role for ${u.name}`}>
                          <option value="patient">Patient</option>
                          <option value="operator">Doctor / Operator</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {tab === "payments" && (
          transactions.length === 0 ? (
            <div className="empty"><CreditCard size={38} /><h3>No transactions yet</h3><p>Stripe and demo payments will be audited here.</p></div>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Transaction ID</th><th>Patient</th><th>Amount</th><th>Gateway</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx._id}>
                      <td><code style={{ fontSize: 13 }}>{tx.transactionId}</code></td>
                      <td>{tx.patientName || tx.patientId || "—"}</td>
                      <td><b>{bdt(tx.amount)}</b></td>
                      <td>{tx.gateway || "—"}</td>
                      <td><span className={tx.status === "Paid" ? "badge" : "badge badge-warn"}>{tx.status}</span></td>
                      <td className="meta">{tx.createdAt ? new Date(tx.createdAt).toLocaleString("en-GB") : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {tab === "messages" && (
          messages.length === 0 ? (
            <div className="empty"><Mail size={38} /><h3>No support messages</h3><p>Submissions from the Contact page will appear here.</p></div>
          ) : (
            <div className="grid">
              {messages.map((m) => (
                <article className="card" key={m._id}>
                  <b>{m.subject}</b>
                  <p className="meta" style={{ margin: "4px 0 10px" }}>{m.name} · {m.email}<br />{m.createdAt ? new Date(m.createdAt).toLocaleString("en-GB") : ""}</p>
                  <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{m.message}</p>
                </article>
              ))}
            </div>
          )
        )}
      </div>
    </main>
  );
}

export default function AdminDashboard() {
  return (
    <AuthGuard role="admin">
      <AdminInner />
    </AuthGuard>
  );
}
