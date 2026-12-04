"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Moon,
  Save,
  Settings as SettingsIcon,
  Sun,
  User,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/ToastProvider";

export default function SettingsPage() {
  const { user, displayName, refreshUser, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const router = useRouter();

  const [nameInput, setNameInput] = useState(displayName);
  const [savingName, setSavingName] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [sendingResetEmail, setSendingResetEmail] = useState(false);

  useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingName) return;
    const trimmed = nameInput.trim();
    if (!trimmed) {
      showToast("Display name cannot be empty.", "error");
      return;
    }

    setSavingName(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: trimmed },
      });
      if (error) {
        showToast(error.message, "error");
        return;
      }
      await refreshUser();
      showToast("Display name updated.", "success");
    } finally {
      setSavingName(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!user?.email || sendingResetEmail) return;
    setSendingResetEmail(true);
    try {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/reset-password`
          : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo,
      });
      if (error) {
        showToast(error.message, "error");
        return;
      }
      showToast(`Password reset email sent to ${user.email}.`, "success");
    } finally {
      setSendingResetEmail(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (updatingPassword) return;
    if (newPassword.length < 6) {
      showToast("Password must be at least 6 characters.", "error");
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        showToast(error.message, "error");
        return;
      }
      setNewPassword("");
      showToast("Password updated successfully.", "success");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    showToast("Logged out successfully.", "info");
    router.replace("/login");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-5 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
          <SettingsIcon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--tf-text)]">
            Settings
          </h1>
          <p className="text-sm text-[var(--tf-text-muted)]">
            Manage your profile, workspace theme, and account security.
          </p>
        </div>
      </div>

      {/* Profile Section */}
      <section className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-6 shadow-xs">
        <div className="flex items-center gap-4 border-b border-[var(--tf-border)] pb-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-500 text-xl font-extrabold text-white shadow-md shadow-violet-600/20">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--tf-text)]">
              {displayName}
            </h2>
            <p className="text-sm text-[var(--tf-text-muted)]">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSaveName} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                <User className="h-3.5 w-3.5 text-violet-500" />
                Display Name
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
                className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-4 py-2.5 text-sm text-[var(--tf-text)] outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                <Mail className="h-3.5 w-3.5 text-violet-500" />
                Email Address
              </label>
              <input
                type="email"
                value={user?.email ?? ""}
                disabled
                className="w-full cursor-not-allowed rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-4 py-2.5 text-sm text-[var(--tf-text-muted)] opacity-75"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingName}
              className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-700 disabled:opacity-60"
            >
              {savingName ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Appearance Section */}
      <section className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-6 shadow-xs">
        <h2 className="text-base font-bold text-[var(--tf-text)]">
          Theme Preferences
        </h2>
        <p className="mt-0.5 text-xs text-[var(--tf-text-muted)]">
          Choose between the crisp light SaaS interface or dark workspace mode.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              theme === "light"
                ? "border-violet-600 bg-violet-50/70 ring-2 ring-violet-500/20 dark:bg-violet-500/15"
                : "border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] hover:border-violet-300"
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-amber-500 shadow-xs">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--tf-text)]">
                Light Mode
              </p>
              <p className="text-xs text-[var(--tf-text-muted)]">
                Clean white cards &amp; soft lavender accents
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              theme === "dark"
                ? "border-violet-600 bg-violet-50/70 ring-2 ring-violet-500/20 dark:bg-violet-500/15"
                : "border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] hover:border-violet-300"
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-violet-400 shadow-xs">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--tf-text)]">
                Dark Mode
              </p>
              <p className="text-xs text-[var(--tf-text-muted)]">
                Low-glare slate surface for night focus
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Security & Password Reset */}
      <section
        id="security"
        className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--tf-text)]">
              Password &amp; Security
            </h2>
            <p className="mt-0.5 text-xs text-[var(--tf-text-muted)]">
              Update your password directly or request a Supabase password reset
              email.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSendResetEmail()}
            disabled={sendingResetEmail}
            className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700 transition hover:bg-violet-100 disabled:opacity-60 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300"
          >
            {sendingResetEmail ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Mail className="h-3.5 w-3.5" />
            )}
            Send Password Reset Email
          </button>
        </div>

        <form
          onSubmit={handleUpdatePassword}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
              <KeyRound className="h-3.5 w-3.5 text-violet-500" />
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              placeholder="Minimum 6 characters"
              className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-4 py-2.5 text-sm text-[var(--tf-text)] outline-none focus:border-violet-500"
            />
          </div>
          <button
            type="submit"
            disabled={updatingPassword}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:opacity-60"
          >
            {updatingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </form>
      </section>

      {/* Logout Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-rose-200 bg-rose-50/50 p-6 dark:border-rose-500/30 dark:bg-rose-500/10">
        <div>
          <h2 className="text-base font-bold text-rose-900 dark:text-rose-200">
            Sign Out of Taskora
          </h2>
          <p className="text-xs text-rose-700 dark:text-rose-300">
            End your current session on this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </section>
    </div>
  );
}
