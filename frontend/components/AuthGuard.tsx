"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!isConfigured || !user)) {
      router.replace("/login");
    }
  }, [loading, user, isConfigured, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--tf-bg)]">
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-4 shadow-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
          <span className="text-sm font-medium text-[var(--tf-text-muted)]">
            Verifying your workspace...
          </span>
        </div>
      </div>
    );
  }

  if (!isConfigured || !user) {
    return null;
  }

  return <>{children}</>;
}
