"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { FeatureCard } from "@/components/ui";

const sectionClass = "surface-card rounded-3xl p-6 sm:p-8";

export default function HomePage() {
  const features = [
    {
      title: "AI Inspection Workflow",
      description: "Capture issue proof with guided media flow and fraud-aware verification.",
      accent: "linear-gradient(90deg, #22d3ee, #6366f1)"
    },
    {
      title: "Live Issue Lifecycle",
      description: "Track each complaint from submission to moderation and final resolution.",
      accent: "linear-gradient(90deg, #a78bfa, #ec4899)"
    },
    {
      title: "Behavioral Trust Scoring",
      description: "Scores react dynamically to payment habits, disputes, and verified repairs.",
      accent: "linear-gradient(90deg, #34d399, #22d3ee)"
    },
    {
      title: "Dual Dashboards",
      description: "Tenant, landlord, and admin dashboards with role-specific modern insights.",
      accent: "linear-gradient(90deg, #f59e0b, #fb7185)"
    }
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="rounded-3xl bg-hero-gradient p-7 text-white sm:p-10">
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-bold">
          Renting Should Be Built on Trust, Not Guesswork
        </motion.h1>
        <p className="mt-4 max-w-2xl text-white/90">
          A trust-based rental ecosystem with evidence-first issue workflows, rental credibility passports, and
          score-driven accountability.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/register" className="rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700 shadow-lg">
            Get Started
          </Link>
          <Link href="/register" className="rounded-xl border border-white/60 px-5 py-3">
            Register as Tenant / Landlord
          </Link>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-2xl font-semibold text-slate-100">Problem</h2>
        <ul className="mt-4 grid gap-3 text-slate-300 md:grid-cols-3">
          <li className="rounded-xl border border-white/10 bg-white/5 p-3">Tenants lose deposits unfairly</li>
          <li className="rounded-xl border border-white/10 bg-white/5 p-3">No rental credibility history</li>
          <li className="rounded-xl border border-white/10 bg-white/5 p-3">Fake reviews and unverifiable claims</li>
        </ul>
      </section>

      <section className={sectionClass}>
        <h2 className="text-2xl font-semibold text-slate-100">Solution</h2>
        <div className="mt-4 grid gap-4 text-slate-200 md:grid-cols-3">
          <div className="rounded-xl border border-indigo-300/20 bg-indigo-500/10 p-4">Rental Credibility Passport</div>
          <div className="rounded-xl border border-cyan-300/20 bg-cyan-500/10 p-4">AI-assisted issue verification</div>
          <div className="rounded-xl border border-fuchsia-300/20 bg-fuchsia-500/10 p-4">Transparent trust scoring</div>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-2xl font-semibold text-slate-100">Features</h2>
        <p className="mt-2 text-sm text-slate-300">Modern card view of core platform capabilities.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              accent={feature.accent}
            />
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-2xl font-semibold text-slate-100">How It Works</h2>
        <p className="mt-3 text-slate-300">Tenant → Property → Issue → AI/Verification → Score</p>
      </section>

      <section className={sectionClass}>
        <h2 className="text-2xl font-semibold text-slate-100">Testimonials</h2>
        <div className="mt-4 grid gap-4 text-slate-300 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">"Finally, deposit settlements feel fair."</div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">"Issue timelines remove endless back-and-forth."</div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">"Trust score helped us rent faster."</div>
        </div>
      </section>

      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 to-cyan-600 p-8 text-center text-white">
        <h2 className="text-2xl font-semibold">Build your rental trust graph today</h2>
        <Link href="/register" className="mt-5 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700">
          Start with RentTrustAI
        </Link>
      </section>
    </div>
  );
}
