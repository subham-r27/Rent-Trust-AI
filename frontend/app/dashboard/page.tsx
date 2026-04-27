"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/AuthProvider";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    router.push(`/dashboard/${user.role}`);
  }, [router, user]);

  return <div className="surface-card">Redirecting to your dashboard...</div>;
}
