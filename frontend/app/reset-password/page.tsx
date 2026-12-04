"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useToast } from "@/components/ToastProvider";

export default function ResetPasswordPage() {
  const { showToast } = useToast();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isRecoverySession, setIsRecoverySession] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecoverySession(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!isSupabaseConfigured) {
      setError(
        "Supabase credentials are not configured in frontend/.env.local.",
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/reset-password`
          : undefined;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo },
      );
      if (resetErr) {
        setError(resetErr.message);
        return;
      }
      setSent(true);
      showToast("Password reset link sent!", "success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send reset link.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateErr) {
        setError(updateErr.message);
        return;
      }
      showToast("Password updated! Redirecting to dashboard...", "success");
      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update password.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f5f6fa] via-[#f3effe] to-[#ece7fd] p-4 dark:from-[#0e1018] dark:via-[#141526] dark:to-[#18172c]">
      <div className="w-full max-w-md rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-6 shadow-2xl shadow-violet-900/10 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold text-[var(--tf-text)]">
            Taskora
          </span>
        </div>

        {isRecoverySession ? (
          <>
            <h1 className="text-xl font-extrabold text-[var(--tf-text)]">
              Set a new password
            </h1>
            <p className="mt-1 text-sm text-[var(--tf-text-muted)]">
              Choose a strong password for your Taskflow account.
            </p>
            {error && (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}
            <form onSubmit={handleUpdatePassword} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tf-text-muted)]" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                    placeholder="At least 6 characters"
                    className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-3 pl-10 pr-4 text-sm text-[var(--tf-text)] outline-none focus:border-violet-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <KeyRound className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-extrabold text-[var(--tf-text)]">
              Reset your password
            </h1>
            <p className="mt-1 text-sm text-[var(--tf-text-muted)]">
              Enter your account email and we&apos;ll send a recovery link.
            </p>

            {sent ? (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-4 w-4" />
                  Reset email sent
                </div>
                <p className="mt-1 text-xs">
                  Check <strong>{email}</strong> for your password reset link.
                </p>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    {error}
                  </div>
                )}
                <form onSubmit={handleRequestReset} className="mt-5 space-y-4">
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
                        required
                        placeholder="you@company.com"
                        className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-3 pl-10 pr-4 text-sm text-[var(--tf-text)] outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-violet-600/20 hover:bg-violet-700 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Send Reset Link
                  </button>
                </form>
              </>
            )}
          </>
        )}

        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tf-text-muted)] hover:text-violet-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
