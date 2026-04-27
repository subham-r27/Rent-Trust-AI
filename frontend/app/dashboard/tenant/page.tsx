"use client";

import { FormEvent, useEffect, useState } from "react";

import { Speedometer, WorkflowTimeline } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";

export default function TenantDashboard() {
  const { token, user } = useAuth();
  const [properties, setProperties] = useState<any[]>([]);
  const [issues, setIssues] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<number>(0);
  const [desc, setDesc] = useState("");

  useEffect(() => {
    if (!token) return;
    Promise.all([api<any[]>("/properties", {}, token), api<any[]>("/issues", {}, token)]).then(([p, i]) => {
      setProperties(p);
      setIssues(i);
      if (p[0]) setSelectedProperty(p[0].id);
    });
  }, [token]);

  async function requestProperty(propertyId: number) {
    if (!token) return;
    await api("/tenant/requests", { method: "POST", body: JSON.stringify({ property_id: propertyId }) }, token);
  }

  async function payRent(isEarly: boolean) {
    if (!token || !selectedProperty) return;
    await api(
      "/tenant/pay",
      { method: "POST", body: JSON.stringify({ property_id: selectedProperty, amount: 30000, is_early: isEarly }) },
      token
    );
  }

  async function raiseIssue(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedProperty) return;
    await api(
      "/tenant/issues",
      {
        method: "POST",
        body: JSON.stringify({
          property_id: selectedProperty,
          description: desc,
          media_url: "https://example.com/live-capture.mp4",
          is_live_capture: true
        })
      },
      token
    );
    setIssues(await api("/issues", {}, token));
    setDesc("");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gradient">Tenant Dashboard</h1>
      <Speedometer score={Math.round(user?.trust_score || 0)} />
      <div className="surface-card">
        <h2 className="text-xl font-semibold text-slate-100">Property Discovery</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {properties.map((p) => (
            <div key={p.id} className="rounded-xl border border-white/15 bg-white/5 p-4">
              <p className="font-semibold text-slate-100">{p.title}</p>
              <p className="text-sm text-slate-300">{p.location}</p>
              <p className="text-sm text-slate-300">Rent: {p.monthly_rent}</p>
              <button className="btn-modern mt-2" onClick={() => requestProperty(p.id)}>
                Send Request
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="surface-card">
        <h2 className="text-xl font-semibold text-slate-100">Rental Passport</h2>
        <p className="text-sm text-slate-300">
          Includes payment history, issues raised, disputes, and your dynamic trust score.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded-lg bg-emerald-600 px-3 py-2 text-white" onClick={() => payRent(true)}>
            Pay Rent Early (+5)
          </button>
          <button className="rounded-lg bg-rose-600 px-3 py-2 text-white" onClick={() => payRent(false)}>
            Pay Rent Late (-5)
          </button>
        </div>
      </div>
      <div className="surface-card">
        <h2 className="text-xl font-semibold text-slate-100">Raise Issue (Live Camera Only)</h2>
        <form onSubmit={raiseIssue} className="mt-4 space-y-3">
          <select className="input-modern" onChange={(e) => setSelectedProperty(Number(e.target.value))}>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <textarea
            className="input-modern min-h-28"
            placeholder="Describe the issue and evidence details"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <button className="btn-modern">
            Upload Live Capture and Submit
          </button>
        </form>
        <div className="mt-4 space-y-2">
          {issues.map((i) => (
            <div key={i.id} className="rounded-lg border border-white/15 bg-white/5 p-3 text-sm text-slate-200">
              #{i.id} - {i.status}
            </div>
          ))}
        </div>
      </div>
      <WorkflowTimeline />
    </div>
  );
}
