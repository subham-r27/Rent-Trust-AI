"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@renttrust.ai");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const data = await api<{ access_token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      await login(data.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="surface-card mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-semibold text-slate-100">Welcome back</h1>
      <input className="input-modern" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input
        type="password"
        className="input-modern"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <button className="btn-modern w-full">Login</button>
    </form>
  );
}
