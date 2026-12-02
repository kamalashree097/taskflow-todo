"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  StickyNote,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "./ToastProvider";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Tasks", href: "/tasks", icon: CheckSquare },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Task Overview", href: "/overview", icon: BarChart3 },
  { label: "Notes", href: "/notes", icon: StickyNote },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut, displayName, user } = useAuth();
  const { showToast } = useToast();

  const handleLogout = async () => {
    await signOut();
    showToast("Signed out successfully.", "info");
    router.replace("/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--tf-surface)] px-4 py-6">
      <div>
        {/* Brand Header */}
        <div className="mb-8 flex items-center justify-between px-2">
          <Link
            href="/dashboard"
            onClick={onCloseMobile}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-500 text-white shadow-md shadow-violet-600/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-[var(--tf-text)]">
                Taskflow
              </span>
              <span className="block text-[11px] font-medium text-violet-600 dark:text-violet-400">
                Smart Workspace
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-xl p-1.5 text-[var(--tf-text-muted)] transition hover:bg-[var(--tf-surface-subtle)] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1.5" aria-label="Main Navigation">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/20"
                    : "text-[var(--tf-text-muted)] hover:bg-[var(--tf-accent-soft)] hover:text-violet-700 dark:hover:text-violet-300"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] transition-transform group-hover:scale-105 ${
                    isActive
                      ? "text-white"
                      : "text-[var(--tf-text-muted)] group-hover:text-violet-600 dark:group-hover:text-violet-300"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card + Logout */}
      <div className="space-y-3 border-t border-[var(--tf-border)] pt-4">
        <div className="flex items-center gap-3 rounded-2xl bg-[var(--tf-surface-subtle)] px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-sm font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-[var(--tf-text)]">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-[var(--tf-text-muted)]">
              {user?.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <LogOut className="h-[18px] w-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[var(--tf-border)] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Collapsible Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[var(--tf-border)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
