"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, Search, SearchX } from "lucide-react";
import { API_URL, CITIES, DEPARTMENTS, type Doctor } from "../../lib/constants";
import DoctorCard from "../../components/DoctorCard";

const LIMIT = 9;

function DoctorsInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [items, setItems] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(params.get("search") || "");
  const [specialty, setSpecialty] = useState(params.get("specialty") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [minFee, setMinFee] = useState(params.get("minFee") || "");
  const [maxFee, setMaxFee] = useState(params.get("maxFee") || "");
  const [sort, setSort] = useState(params.get("sort") || "rating");
  const page = Math.max(1, Number(params.get("page") || 1));

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (specialty) q.set("specialty", specialty);
    if (location) q.set("location", location);
    if (minFee) q.set("minFee", minFee);
    if (maxFee) q.set("maxFee", maxFee);
    q.set("sort", sort);
    q.set("page", String(page));
    q.set("limit", String(LIMIT));
    try {
      const r = await fetch(`${API_URL}/api/doctors?${q.toString()}`);
      if (!r.ok) throw new Error("bad");
      const d = await r.json();
      setItems(d.items || []);
      setTotal(d.total || 0);
      setPages(d.pages || 1);
    } catch {
      setError("Could not load specialists. Please check that the API server is running and try again.");
      setItems([]);
    }
    setLoading(false);
  }, [search, specialty, location, minFee, maxFee, sort, page]);

  useEffect(() => { load(); }, [load]);

  function apply(nextPage = 1) {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (specialty) q.set("specialty", specialty);
    if (location) q.set("location", location);
    if (minFee) q.set("minFee", minFee);
    if (maxFee) q.set("maxFee", maxFee);
    q.set("sort", sort);
    if (nextPage > 1) q.set("page", String(nextPage));
    router.replace(`/doctors?${q.toString()}`, { scroll: false });
  }

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <h1>Find specialists</h1>
          <p className="meta" style={{ margin: 0 }}>
            {loading ? "Loading verified doctors…" : `${total} verified specialist${total === 1 ? "" : "s"} found`}
            {specialty ? <> in <b>{specialty}</b></> : null}
          </p>
        </div>

        <form
          className="card"
          style={{ marginBottom: 26 }}
          onSubmit={(e) => { e.preventDefault(); apply(1); }}
        >
          <div className="filterbar">
            <label className="field">
              <span>Search name, clinic or keyword</span>
              <input className="input" placeholder="e.g. Lena Fischer, Charité…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            <label className="field">
              <span>Department</span>
              <select className="input" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                <option value="">All departments</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label className="field">
              <span>City</span>
              <select className="input" value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="">All cities</option>
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Min fee (€)</span>
              <input className="input" type="number" min="0" placeholder="Any" value={minFee} onChange={(e) => setMinFee(e.target.value)} />
            </label>
            <label className="field">
              <span>Sort by</span>
              <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="rating">Top rated</option>
                <option value="fee-asc">Fee: low to high</option>
                <option value="fee-desc">Fee: high to low</option>
                <option value="experience">Most experienced</option>
              </select>
            </label>
            <button className="btn btn-primary" type="submit"><Search size={17} /> Search</button>
          </div>
          <label className="field" style={{ maxWidth: 200, margin: "14px 0 0" }}>
            <span>Max fee (€)</span>
            <input className="input" type="number" min="0" placeholder="Any" value={maxFee} onChange={(e) => setMaxFee(e.target.value)} />
          </label>
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="center-state"><Loader2 className="spinner" size={30} /><p>Searching specialists…</p></div>
        ) : items.length ? (
          <>
            <div className="grid">
              {items.map((d) => <DoctorCard key={d._id} doctor={d} />)}
            </div>
            {pages > 1 && (
              <div className="pagination">
                <button disabled={page <= 1} onClick={() => apply(page - 1)}><ChevronLeft size={16} /> Prev</button>
                {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2).map((p) => (
                  <button key={p} className={p === page ? "on" : ""} onClick={() => apply(p)}>{p}</button>
                ))}
                <button disabled={page >= pages} onClick={() => apply(page + 1)}>Next <ChevronRight size={16} /></button>
                <span className="meta">Page {page} of {pages}</span>
              </div>
            )}
          </>
        ) : (
          !error && (
            <div className="empty">
              <SearchX size={38} />
              <h3>No specialists match your filters</h3>
              <p>Try a different department, city or fee range — or ask our AI assistant for guidance.</p>
              <button
                className="btn btn-outline"
                onClick={() => { setSearch(""); setSpecialty(""); setLocation(""); setMinFee(""); setMaxFee(""); router.replace("/doctors"); }}
              >
                Clear all filters
              </button>
            </div>
          )
        )}
      </div>
    </main>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<main className="center-state"><Loader2 className="spinner" size={30} /><p>Loading specialists…</p></main>}>
      <DoctorsInner />
    </Suspense>
  );
}
