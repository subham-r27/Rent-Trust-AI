"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";

import { GlassCard, WorkflowTimeline } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [issues, setIssues] = useState<any[]>([]);

  useEffect(() => {
    if (!token) return;
    Promise.all([api("/admin/stats", {}, token), api<any[]>("/issues", {}, token)]).then(([s, i]) => {
      setStats(s);
      setIssues(i);
    });
  }, [token]);

  async function moderate(issueId: number, approve: boolean) {
    if (!token) return;
    await api(`/admin/issues/${issueId}/moderate`, { method: "PATCH", body: JSON.stringify({ approve }) }, token);
    const i = await api<any[]>("/issues", {}, token);
    setIssues(i);
  }

  if (!stats) return <div className="surface-card">Loading admin analytics...</div>;

  const cardList = [
    ["Total users", stats.total_users],
    ["Total properties", stats.total_properties],
    ["Active rentals", stats.active_rentals],
    ["Issues pending", stats.issues_pending],
    ["Issues resolved", stats.issues_resolved],
    ["Fraud alerts", stats.fraud_alerts]
  ];

  const pieData = [
    { name: "Low", value: 15 },
    { name: "Medium", value: 30 },
    { name: "High", value: 55 }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gradient">Admin Control Layer</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cardList.map(([title, value]) => (
          <GlassCard key={title} title={title} value={value as number} />
        ))}
      </div>
      <GlassCard title="Average trust score" value={stats.avg_trust_score} subtitle="Across all users" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="surface-card">
          <h3 className="mb-3 text-lg font-semibold text-slate-100">Issues Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ m: "Jan", count: 8 }, { m: "Feb", count: 11 }, { m: "Mar", count: 6 }, { m: "Apr", count: 9 }]}>
                <XAxis dataKey="m" stroke="#c7d2fe" />
                <YAxis stroke="#c7d2fe" />
                <Tooltip />
                <Bar dataKey="count" fill="#6D67FF" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="surface-card">
          <h3 className="mb-3 text-lg font-semibold text-slate-100">Trust Score Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                  <Cell fill="#e53935" />
                  <Cell fill="#f9a825" />
                  <Cell fill="#00c853" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <WorkflowTimeline />
      <div className="surface-card">
        <h2 className="text-xl font-semibold text-slate-100">Issue Moderation Queue</h2>
        <div className="mt-4 space-y-3">
          {issues.map((i) => (
            <div key={i.id} className="rounded-xl border border-white/15 bg-white/5 p-4">
              <p className="font-medium text-slate-100">Issue #{i.id}</p>
              <p className="text-sm text-slate-300">{i.description}</p>
              <p className="text-xs text-slate-400">Status: {i.status}</p>
              <div className="mt-3 flex gap-2">
                <button className="rounded-lg bg-green-600 px-3 py-1 text-white" onClick={() => moderate(i.id, true)}>
                  Approve
                </button>
                <button className="rounded-lg bg-red-600 px-3 py-1 text-white" onClick={() => moderate(i.id, false)}>
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
