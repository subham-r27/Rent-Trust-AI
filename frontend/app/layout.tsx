"use client";

import "./globals.css";
import Link from "next/link";
import { useState } from "react";

import { AuthProvider, useAuth } from "@/components/AuthProvider";

function Topbar({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const { user, logout } = useAuth();
  return (
    <html lang="en" className={dark ? "dark" : ""}>
      <body className="min-h-screen bg-grid">
        <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/65 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <Link href="/" className="text-xl font-bold text-gradient">
              RentTrustAI
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-sm sm:gap-3">
              <button onClick={() => setDark((v) => !v)} className="btn-ghost">
                {dark ? "Light" : "Dark"}
              </button>
              <Link href="/dashboard" className="btn-ghost">
                Dashboard
              </Link>
              {!user ? (
                <Link href="/login" className="btn-modern">
                  Login
                </Link>
              ) : (
                <button onClick={logout} className="btn-ghost">
                  Logout
                </button>
              )}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
      </body>
    </html>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Topbar>{children}</Topbar>
    </AuthProvider>
  );
}
