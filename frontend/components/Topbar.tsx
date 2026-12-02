"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Calendar as CalendarIcon,
  ChevronDown,
  KeyRound,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useTasks } from "@/context/TaskContext";
import { useToast } from "./ToastProvider";

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenAddTask: () => void;
}

export function Topbar({ onOpenMobileMenu, onOpenAddTask }: TopbarProps) {
  const { user, displayName, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { todos, searchQuery, setSearchQuery } = useTasks();
  const { showToast } = useToast();
  const router = useRouter();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const todayFormatted = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date());
  }, []);

  const todayIso = useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const alertTasks = useMemo(() => {
    return todos.filter(
      (t) => !t.completed && t.due_date && t.due_date <= todayIso
    );
  }, [todos, todayIso]);

  const handleLogout = async () => {
    setProfileOpen(false);
    await signOut();
    showToast("Signed out successfully.", "info");
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tf-border)] bg-[var(--tf-surface)]/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
      {/* Left: Mobile Menu + Search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] text-[var(--tf-text)] transition hover:border-violet-300 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tf-text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks by title..."
            aria-label="Search tasks by title"
            className="h-10 w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] pl-10 pr-9 text-sm text-[var(--tf-text)] outline-none transition placeholder:text-[var(--tf-text-muted)] focus:border-violet-500 focus:bg-[var(--tf-surface)] focus:ring-2 focus:ring-violet-500/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--tf-text-muted)] hover:bg-slate-200/60 dark:hover:bg-slate-700"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Date + Quick Add + Theme + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3 py-2 text-xs font-semibold text-[var(--tf-text-muted)] xl:flex">
          <CalendarIcon className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
          <span>{todayFormatted}</span>
        </div>

        <button
          type="button"
          onClick={onOpenAddTask}
          className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-violet-600 px-3.5 text-xs font-semibold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-700 sm:px-4 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Task</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] text-[var(--tf-text-muted)] transition hover:border-violet-300 hover:text-violet-600 dark:hover:text-violet-300"
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
        >
          {theme === "light" ? (
            <Moon className="h-[18px] w-[18px]" />
          ) : (
            <Sun className="h-[18px] w-[18px]" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] text-[var(--tf-text-muted)] transition hover:border-violet-300 hover:text-violet-600 dark:hover:text-violet-300"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            {alertTasks.length > 0 && (
              <span className="absolute right-2 top-2 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface)] shadow-xl">
              <div className="flex items-center justify-between border-b border-[var(--tf-border)] px-4 py-3">
                <span className="text-sm font-bold text-[var(--tf-text)]">
                  Task Reminders
                </span>
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                  {alertTasks.length} due
                </span>
              </div>
              <div className="max-h-64 divide-y divide-[var(--tf-border)] overflow-y-auto">
                {alertTasks.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[var(--tf-text-muted)]">
                    All caught up! No overdue or due-today tasks.
                  </div>
                ) : (
                  alertTasks.map((task) => {
                    const isOverdue = task.due_date && task.due_date < todayIso;
                    return (
                      <Link
                        key={task.id}
                        href="/tasks"
                        onClick={() => setNotifOpen(false)}
                        className="block px-4 py-3 transition hover:bg-[var(--tf-surface-subtle)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-[var(--tf-text)]">
                            {task.title}
                          </p>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isOverdue
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                            }`}
                          >
                            {isOverdue ? "Overdue" : "Due Today"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[var(--tf-text-muted)]">
                          {task.category} • Due {task.due_date}
                        </p>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-1.5 pl-1.5 pr-2.5 transition hover:border-violet-300"
            aria-label="Open profile menu"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-purple-500 text-xs font-bold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden max-w-[110px] truncate text-xs font-semibold text-[var(--tf-text)] md:inline">
              {displayName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--tf-text-muted)]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface)] py-1.5 shadow-xl">
              <div className="border-b border-[var(--tf-border)] px-4 py-2.5">
                <p className="truncate text-sm font-bold text-[var(--tf-text)]">
                  {displayName}
                </p>
                <p className="truncate text-xs text-[var(--tf-text-muted)]">
                  {user?.email}
                </p>
              </div>
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[var(--tf-text)] transition hover:bg-[var(--tf-surface-subtle)]"
              >
                <Settings className="h-4 w-4 text-violet-500" />
                Account Settings
              </Link>
              <Link
                href="/settings#security"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[var(--tf-text)] transition hover:bg-[var(--tf-surface-subtle)]"
              >
                <KeyRound className="h-4 w-4 text-violet-500" />
                Reset Password
              </Link>
              <div className="my-1 border-t border-[var(--tf-border)]" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
