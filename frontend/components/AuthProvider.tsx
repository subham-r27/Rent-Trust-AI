"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";

type Role = "admin" | "tenant" | "landlord";
type User = { id: number; name: string; email: string; role: Role; trust_score: number };

type AuthState = {
  token: string | null;
  user: User | null;
  login: (token: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("rt_token");
    if (stored) {
      setToken(stored);
      api<User>("/me", {}, stored).then(setUser).catch(() => localStorage.removeItem("rt_token"));
    }
  }, []);

  async function login(nextToken: string) {
    localStorage.setItem("rt_token", nextToken);
    setToken(nextToken);
    const me = await api<User>("/me", {}, nextToken);
    setUser(me);
  }

  function logout() {
    localStorage.removeItem("rt_token");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({ token, user, login, logout }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
