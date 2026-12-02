"use client";

import React from "react";
import { AlertCircle, Plus, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTasks } from "@/context/TaskContext";
import { useTaskModals } from "@/components/AppShell";
import { KanbanBoard } from "@/components/KanbanBoard";
import { RightPanel } from "@/components/RightPanel";

export default function DashboardPage() {
  const { displayName } = useAuth();
  const { todos, error, loading, refreshAll } = useTasks();
  const { openCreateTaskModal } = useTaskModals();

  const pendingCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="mx-auto max-w-[1600px]">
      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshAll()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-xs transition hover:bg-rose-100 dark:bg-slate-900 dark:text-rose-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Main Kanban Workspace */}
        <div className="space-y-5 xl:col-span-8 2xl:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-5 shadow-xs">
            <div>
              <span className="inline-flex items-center rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                Workspace Board
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--tf-text)]">
                Welcome back, {displayName}
              </h1>
              <p className="mt-0.5 text-sm text-[var(--tf-text-muted)]">
                You have{" "}
                <span className="font-bold text-violet-600 dark:text-violet-400">
                  {pendingCount}
                </span>{" "}
                active {pendingCount === 1 ? "task" : "tasks"} remaining. Drag cards
                between columns to update progress.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void refreshAll()}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--tf-text)] transition hover:border-violet-300"
                title="Refresh tasks from database"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Sync
              </button>
              <button
                type="button"
                onClick={() => openCreateTaskModal({ status: "todo" })}
                className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-700 sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                Add Task
              </button>
            </div>
          </div>

          <KanbanBoard />
        </div>

        {/* Right Overview Sidebar */}
        <div className="xl:col-span-4 2xl:col-span-3">
          <RightPanel />
        </div>
      </div>
    </div>
  );
}
