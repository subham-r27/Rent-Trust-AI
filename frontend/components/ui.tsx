"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function GlassCard({
  title,
  value,
  subtitle
}: {
  title: string;
  value: string | number;
  subtitle?: string;
}) {
  return (
    <motion.div whileHover={{ y: -4 }} className="surface-card">
      <p className="text-sm text-slate-300">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-100">{value}</p>
      {subtitle ? <p className="mt-1 text-xs text-slate-400">{subtitle}</p> : null}
    </motion.div>
  );
}

export function Speedometer({ score }: { score: number }) {
  const safeScore = Math.max(0, Math.min(100, score));
  const color = safeScore > 75 ? "#22d3ee" : safeScore > 45 ? "#f59e0b" : "#fb7185";
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setDisplayScore((prev) => {
        if (prev >= safeScore) {
          window.clearInterval(id);
          return safeScore;
        }
        return Math.min(prev + 2, safeScore);
      });
    }, 16);
    return () => window.clearInterval(id);
  }, [safeScore]);

  return (
    <div className="surface-card relative overflow-hidden">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-cyan-400/20 blur-2xl" />
      <p className="relative text-sm text-slate-300">Trust Score</p>
      <div className="relative mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="relative h-36 w-36 self-center">
          <motion.div
            className="absolute inset-0 rounded-full"
            initial={{ rotate: -90 }}
            animate={{ rotate: 270 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            style={{
              background: `conic-gradient(${color} ${safeScore * 3.6}deg, rgba(148,163,184,0.18) 0deg)`
            }}
          />
          <div className="absolute inset-2 rounded-full bg-slate-950/90" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold text-slate-100">{displayScore}</span>
          </div>
        </div>
        <div className="w-full">
          <div className="h-3 w-full rounded-full bg-slate-800/90">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${safeScore}%` }}
              transition={{ duration: 1 }}
              style={{ background: color }}
              className="h-3 rounded-full shadow-[0_0_20px_rgba(34,211,238,0.45)]"
            />
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {safeScore >= 75 ? "Excellent credibility momentum" : safeScore >= 45 ? "Moderate trust profile" : "Trust needs improvement"}
          </p>
        </div>
      </div>
    </div>
  );
}

export function FeatureCard({
  title,
  description,
  accent
}: {
  title: string;
  description: string;
  accent: string;
}) {
  return (
    <motion.div whileHover={{ y: -5, scale: 1.01 }} className="surface-card relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1" style={{ background: accent }} />
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
    </motion.div>
  );
}

export function WorkflowTimeline() {
  const steps = [
    "Tenant raises issue with live capture",
    "Admin verifies authenticity",
    "Landlord receives approved issue",
    "Landlord uploads live repair proof",
    "Admin verifies repair completion",
    "Trust scores updated automatically"
  ];
  return (
    <div className="surface-card">
      <h3 className="text-lg font-semibold text-slate-100">Issue Workflow Timeline</h3>
      <div className="mt-5 space-y-3">
        {steps.map((step, i) => (
          <div key={step} className="flex items-start gap-3">
            <div className="mt-1 h-2.5 w-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500" />
            <p className="text-sm text-slate-200">
              {i + 1}. {step}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
