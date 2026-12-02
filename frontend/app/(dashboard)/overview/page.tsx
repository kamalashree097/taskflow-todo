"use client";

import React, { useMemo } from "react";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Layers,
  ListTodo,
  TrendingUp,
} from "lucide-react";
import { useTasks } from "@/context/TaskContext";
import { useTaskModals } from "@/components/AppShell";

export default function TaskOverviewPage() {
  const { todos } = useTasks();
  const { openEditTaskModal } = useTaskModals();

  const todayIso = new Date().toISOString().slice(0, 10);

  const metrics = useMemo(() => {
    const total = todos.length;
    const todo = todos.filter((t) => t.status === "todo").length;
    const inProgress = todos.filter((t) => t.status === "in_progress").length;
    const completed = todos.filter((t) => t.status === "completed").length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const high = todos.filter((t) => t.priority === "high").length;
    const medium = todos.filter((t) => t.priority === "medium").length;
    const low = todos.filter((t) => t.priority === "low").length;

    const overdue = todos.filter(
      (t) => !t.completed && t.due_date && t.due_date < todayIso
    );

    const categoryCounts: Record<string, { total: number; done: number }> = {};
    for (const t of todos) {
      const cat = t.category || "General";
      if (!categoryCounts[cat]) categoryCounts[cat] = { total: 0, done: 0 };
      categoryCounts[cat].total += 1;
      if (t.completed) categoryCounts[cat].done += 1;
    }

    return {
      total,
      todo,
      inProgress,
      completed,
      completionRate,
      high,
      medium,
      low,
      overdue,
      categories: Object.entries(categoryCounts).sort(
        (a, b) => b[1].total - a[1].total
      ),
    };
  }, [todos, todayIso]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--tf-text)]">
              Task Overview
            </h1>
            <p className="text-sm text-[var(--tf-text-muted)]">
              Real-time analytics across your tasks, priorities, and categories.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
          <TrendingUp className="h-4 w-4" />
          <span>{metrics.completionRate}% Completion Rate</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Tasks",
            value: metrics.total,
            icon: Layers,
            tint: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
          },
          {
            label: "To Do",
            value: metrics.todo,
            icon: ListTodo,
            tint: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
          },
          {
            label: "In Progress",
            value: metrics.inProgress,
            icon: Clock,
            tint: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
          },
          {
            label: "Completed",
            value: metrics.completed,
            icon: CheckCircle2,
            tint: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--tf-text-muted)]">
                {card.label}
              </span>
              <div className={`rounded-xl p-2 ${card.tint}`}>
                <card.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[var(--tf-text)]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Priority Breakdown */}
        <div className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-6 shadow-xs">
          <h2 className="text-base font-bold text-[var(--tf-text)]">
            Tasks by Priority
          </h2>
          <p className="mt-0.5 text-xs text-[var(--tf-text-muted)]">
            Distribution of workload urgency across all tasks.
          </p>

          <div className="mt-5 space-y-4">
            {[
              { label: "High Priority", count: metrics.high, bar: "bg-rose-500" },
              {
                label: "Medium Priority",
                count: metrics.medium,
                bar: "bg-orange-500",
              },
              { label: "Low Priority", count: metrics.low, bar: "bg-emerald-500" },
            ].map((item) => {
              const pct =
                metrics.total === 0
                  ? 0
                  : Math.round((item.count / metrics.total) * 100);
              return (
                <div key={item.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[var(--tf-text)]">{item.label}</span>
                    <span className="text-[var(--tf-text-muted)]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--tf-surface-subtle)]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-6 shadow-xs">
          <h2 className="text-base font-bold text-[var(--tf-text)]">
            Tasks by Category
          </h2>
          <p className="mt-0.5 text-xs text-[var(--tf-text-muted)]">
            Completion progress grouped by category.
          </p>

          {metrics.categories.length === 0 ? (
            <p className="mt-8 text-center text-sm text-[var(--tf-text-muted)]">
              Create tasks to see category analytics.
            </p>
          ) : (
            <div className="mt-5 space-y-3.5">
              {metrics.categories.map(([cat, info]) => {
                const pct = Math.round((info.done / info.total) * 100);
                return (
                  <div key={cat}>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span className="text-[var(--tf-text)]">{cat}</span>
                      <span className="text-[var(--tf-text-muted)]">
                        {info.done}/{info.total} done ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--tf-surface-subtle)]">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Overdue Alert List */}
      <div className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-rose-500" />
          <h2 className="text-base font-bold text-[var(--tf-text)]">
            Overdue Attention Needed ({metrics.overdue.length})
          </h2>
        </div>

        {metrics.overdue.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--tf-text-muted)]">
            Great job! You have no overdue tasks.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {metrics.overdue.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => openEditTaskModal(task)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5 text-left transition hover:bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--tf-text)]">
                    {task.title}
                  </p>
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    Due {task.due_date} • {task.category}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-rose-600 dark:bg-slate-900 dark:text-rose-300">
                  Edit
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
