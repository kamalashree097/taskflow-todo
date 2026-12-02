"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Clock, Layers, ListTodo } from "lucide-react";
import { useTasks } from "@/context/TaskContext";

export function ProductivityWidget() {
  const { todos } = useTasks();

  const stats = useMemo(() => {
    const total = todos.length;
    const pending = todos.filter((t) => t.status === "todo").length;
    const inProgress = todos.filter((t) => t.status === "in_progress").length;
    const completed = todos.filter((t) => t.status === "completed").length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, pending, inProgress, completed, percentage };
  }, [todos]);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (stats.percentage / 100) * circumference;

  return (
    <div className="space-y-4 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-5 shadow-xs">
      {/* Task Overview Counts */}
      <div>
        <h3 className="text-sm font-bold text-[var(--tf-text)]">Task Overview</h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[var(--tf-surface-subtle)] p-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--tf-text-muted)]">
              <span>Total</span>
              <Layers className="h-3.5 w-3.5 text-violet-500" />
            </div>
            <p className="mt-1 text-xl font-extrabold text-[var(--tf-text)]">
              {stats.total}
            </p>
          </div>

          <div className="rounded-2xl bg-violet-50/70 p-3 dark:bg-violet-500/10">
            <div className="flex items-center justify-between text-[11px] font-semibold text-violet-700 dark:text-violet-300">
              <span>Pending</span>
              <ListTodo className="h-3.5 w-3.5" />
            </div>
            <p className="mt-1 text-xl font-extrabold text-violet-700 dark:text-violet-300">
              {stats.pending}
            </p>
          </div>

          <div className="rounded-2xl bg-amber-50/70 p-3 dark:bg-amber-500/10">
            <div className="flex items-center justify-between text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              <span>In Progress</span>
              <Clock className="h-3.5 w-3.5" />
            </div>
            <p className="mt-1 text-xl font-extrabold text-amber-700 dark:text-amber-300">
              {stats.inProgress}
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50/70 p-3 dark:bg-emerald-500/10">
            <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span>Completed</span>
              <CheckCircle2 className="h-3.5 w-3.5" />
            </div>
            <p className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
              {stats.completed}
            </p>
          </div>
        </div>
      </div>

      {/* Productivity Progress */}
      <div className="border-t border-[var(--tf-border)] pt-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-[var(--tf-text)]">Productivity</h3>
            <p className="mt-0.5 text-xs text-[var(--tf-text-muted)]">
              {stats.total === 0
                ? "Create tasks to track completion."
                : `${stats.completed} of ${stats.total} tasks completed`}
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--tf-surface-subtle)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-purple-500 transition-all duration-500"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </div>

          {/* Circular Progress Indicator */}
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="transparent"
                stroke="currentColor"
                strokeWidth="7"
                className="text-[var(--tf-surface-subtle)]"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="transparent"
                stroke="url(#tf-productivity-gradient)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
              <defs>
                <linearGradient
                  id="tf-productivity-gradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute text-sm font-extrabold text-[var(--tf-text)]">
              {stats.percentage}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
