"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Sparkles } from "lucide-react";

export default function HomePage() {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isConfigured || !user) {
      router.replace("/login");
    } else {
      router.replace("/dashboard");
    }
  }, [user, loading, isConfigured, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--tf-bg)] p-6">
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-4 shadow-sm">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
          <span>Loading Taskflow...</span>
        </div>
      </div>
    </div>
  );
}
