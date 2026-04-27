"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { api } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("tenant");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password, role })
      });
      router.push("/login");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="surface-card mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold text-slate-100">Create account</h1>
      <input className="input-modern" placeholder="Name" onChange={(e) => setName(e.target.value)} />
      <input className="input-modern" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input
        type="password"
        className="input-modern"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <select className="input-modern" value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="tenant">Tenant</option>
        <option value="landlord">Landlord</option>
      </select>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <button className="btn-modern w-full">Register</button>
    </form>
  );
}
