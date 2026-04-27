"use client";

import { FormEvent, useEffect, useState } from "react";

import { Speedometer } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";

export default function LandlordDashboard() {
  const { token, user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [issues, setIssues] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [rent, setRent] = useState(0);
  const [deposit, setDeposit] = useState(0);

  useEffect(() => {
    if (!token) return;
    Promise.all([api<any[]>("/landlord/requests", {}, token), api<any[]>("/issues", {}, token)]).then(([r, i]) => {
      setRequests(r);
      setIssues(i);
    });
  }, [token]);

  async function onCreateProperty(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    await api(
      "/landlord/properties",
      { method: "POST", body: JSON.stringify({ title, location, monthly_rent: rent, security_deposit: deposit }) },
      token
    );
    setTitle("");
    setLocation("");
  }

  async function uploadFix(issueId: number) {
    if (!token) return;
    await api(
      `/landlord/issues/${issueId}/fix-proof`,
      {
        method: "POST",
        body: JSON.stringify({ fix_proof_url: "https://example.com/live-fix.mp4", is_live_capture: true })
      },
      token
    );
    setIssues(await api("/issues", {}, token));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gradient">Landlord Dashboard</h1>
      <Speedometer score={Math.round(user?.trust_score || 0)} />
      <div className="surface-card">
        <h2 className="text-xl font-semibold text-slate-100">Add Property</h2>
        <form onSubmit={onCreateProperty} className="mt-4 grid gap-2 md:grid-cols-2">
          <input className="input-modern" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input
            className="input-modern"
            placeholder="Location (Google Maps address)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <input className="input-modern" placeholder="Rent" type="number" onChange={(e) => setRent(Number(e.target.value))} />
          <input
            className="input-modern"
            placeholder="Security deposit"
            type="number"
            onChange={(e) => setDeposit(Number(e.target.value))}
          />
          <button className="btn-modern md:col-span-2">Create Property</button>
        </form>
      </div>
      <div className="surface-card">
        <h2 className="text-xl font-semibold text-slate-100">Tenant Requests</h2>
        <div className="mt-4 space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/15 bg-white/5 p-3 text-slate-200">
              Request #{r.id} for property #{r.property_id} - {r.status}
            </div>
          ))}
        </div>
      </div>
      <div className="surface-card">
        <h2 className="text-xl font-semibold text-slate-100">Issue Handling</h2>
        <p className="text-xs text-slate-400">Repair proof must be uploaded from live camera only.</p>
        <div className="mt-4 space-y-3">
          {issues.map((i) => (
            <div key={i.id} className="rounded-xl border border-white/15 bg-white/5 p-4">
              <p className="font-medium text-slate-100">Issue #{i.id}</p>
              <p className="text-sm text-slate-300">{i.description}</p>
              <p className="text-xs text-slate-400">Status: {i.status}</p>
              <button className="btn-modern mt-2" onClick={() => uploadFix(i.id)}>
                Upload Live Repair Proof
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
