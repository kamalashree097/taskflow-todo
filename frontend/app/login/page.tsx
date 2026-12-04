"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";

export default function LoginPage() {
  const { user, loading: authLoading, isConfigured } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/dashboard");
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!isConfigured) {
      setError(
        "Supabase credentials are missing. Copy frontend/.env.local.example to frontend/.env.local and add your Supabase URL and Anon Key.",
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      showToast("Welcome back to Taskora!", "success");
      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in right now.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f5f6fa] via-[#f3effe] to-[#ece7fd] p-4 dark:from-[#0e1018] dark:via-[#141526] dark:to-[#18172c]">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] shadow-2xl shadow-violet-900/10 md:grid-cols-5">
        {/* Left Brand Panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-8 text-white md:col-span-2 md:flex">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                Taskora
              </span>
            </div>
            <h1 className="mt-8 text-2xl font-extrabold leading-snug">
              Organize your workflow. Focus on what matters.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-violet-100">
              Manage Kanban boards, track deadlines on your calendar, capture
              quick notes, and run deep-focus Pomodoro sprints in one unified
              workspace.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 text-xs text-violet-100 backdrop-blur-xs">
            <p className="font-semibold text-white">
              Enterprise-grade isolation
            </p>
            <p className="mt-1">
              Secured by Supabase Authentication and PostgreSQL Row Level
              Security.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 md:col-span-3">
          <div className="mb-6 flex items-center gap-2.5 md:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-lg font-extrabold text-[var(--tf-text)]">
              Taskora
            </span>
          </div>

          <h2 className="text-2xl font-extrabold text-[var(--tf-text)]">
            Sign in to your account
          </h2>
          <p className="mt-1 text-sm text-[var(--tf-text-muted)]">
            Welcome back! Enter your credentials to open your dashboard.
          </p>

          {!isConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-bold">Supabase configuration required</p>
                <p className="mt-0.5">
                  Copy <code>frontend/.env.local.example</code> to{" "}
                  <code>frontend/.env.local</code> and fill in your Supabase URL
                  and Anon Key.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tf-text-muted)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-3 pl-10 pr-4 text-sm text-[var(--tf-text)] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                  Password
                </label>
                <Link
                  href="/reset-password"
                  className="text-xs font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tf-text-muted)]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-3 pl-10 pr-11 text-sm text-[var(--tf-text)] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--tf-text-muted)] hover:text-[var(--tf-text)]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--tf-text-muted)]">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400"
            >
              Create free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
