"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Circle,
  Filter,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useTasks } from "@/context/TaskContext";
import { useTaskModals } from "@/components/AppShell";
import { TodoPriority, TodoStatus } from "@/lib/types";

const PRIORITY_BADGE: Record<TodoPriority, string> = {
  high: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  medium:
    "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
  low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
};

const STATUS_BADGE: Record<TodoStatus, string> = {
  todo: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  in_progress:
    "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  completed:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
};

const STATUS_LABEL: Record<TodoStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
};

export default function MyTasksPage() {
  const { todos, loading, searchQuery, setSearchQuery, moveTodoStatus } =
    useTasks();
  const { openCreateTaskModal, openEditTaskModal, requestDeleteTask } =
    useTaskModals();

  const [statusFilter, setStatusFilter] = useState<TodoStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TodoPriority | "all">(
    "all"
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(todos.map((t) => t.category || "General"))
    );
    return unique.sort((a, b) => a.localeCompare(b));
  }, [todos]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return todos
      .filter((task) => {
        if (q && !task.title.toLowerCase().includes(q)) return false;
        if (statusFilter !== "all" && task.status !== statusFilter) return false;
        if (priorityFilter !== "all" && task.priority !== priorityFilter)
          return false;
        if (categoryFilter !== "all" && task.category !== categoryFilter)
          return false;
        return true;
      })
      .sort((a, b) => {
        const da = a.due_date ?? "9999-12-31";
        const db = b.due_date ?? "9999-12-31";
        return sortOrder === "asc"
          ? da.localeCompare(db)
          : db.localeCompare(da);
      });
  }, [todos, searchQuery, statusFilter, priorityFilter, categoryFilter, sortOrder]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-5 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--tf-text)]">
            My Tasks
          </h1>
          <p className="mt-0.5 text-sm text-[var(--tf-text-muted)]">
            Search, filter, sort, and manage all your tasks in one list.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateTaskModal()}
          className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-700"
        >
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tf-text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-2.5 pl-10 pr-4 text-sm text-[var(--tf-text)] outline-none focus:border-violet-500"
          />
        </div>

        <div className="relative">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--tf-text-muted)]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TodoStatus | "all")}
            aria-label="Filter by status"
            className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-2.5 pl-9 pr-3 text-sm font-medium text-[var(--tf-text)] outline-none focus:border-violet-500"
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div>
          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as TodoPriority | "all")
            }
            aria-label="Filter by priority"
            className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2.5 text-sm font-medium text-[var(--tf-text)] outline-none focus:border-violet-500"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        <div className="flex gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="min-w-0 flex-1 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3 py-2.5 text-sm font-medium text-[var(--tf-text)] outline-none focus:border-violet-500"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
            className="inline-flex shrink-0 items-center gap-1 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3 py-2.5 text-xs font-semibold text-[var(--tf-text)] transition hover:border-violet-400"
            title={`Sort due date (${sortOrder === "asc" ? "Earliest first" : "Latest first"})`}
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-violet-600" />
            <span className="hidden sm:inline">
              {sortOrder === "asc" ? "Soonest" : "Latest"}
            </span>
          </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="overflow-hidden rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] shadow-xs">
        {loading && todos.length === 0 ? (
          <div className="space-y-3 p-6">
            <div className="h-14 animate-pulse rounded-2xl bg-[var(--tf-surface-subtle)]" />
            <div className="h-14 animate-pulse rounded-2xl bg-[var(--tf-surface-subtle)]" />
            <div className="h-14 animate-pulse rounded-2xl bg-[var(--tf-surface-subtle)]" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-bold text-[var(--tf-text)]">
              No tasks match your current filters
            </p>
            <p className="mt-1 text-sm text-[var(--tf-text-muted)]">
              Try clearing your filters or create a new task.
            </p>
            <button
              type="button"
              onClick={() => openCreateTaskModal()}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700"
            >
              <Plus className="h-4 w-4" />
              Create Task
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--tf-border)]">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[var(--tf-surface-subtle)]/70 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      void moveTodoStatus(
                        task.id,
                        task.completed ? "todo" : "completed"
                      )
                    }
                    className="mt-0.5 shrink-0 text-violet-600 transition hover:scale-110"
                    aria-label={
                      task.completed ? "Reopen task" : "Mark task completed"
                    }
                    title={
                      task.completed ? "Reopen task" : "Mark task completed"
                    }
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5 text-[var(--tf-text-muted)] hover:text-violet-600" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm font-bold ${
                          task.completed
                            ? "text-[var(--tf-text-muted)] line-through"
                            : "text-[var(--tf-text)]"
                        }`}
                      >
                        {task.title}
                      </h3>
                      <span className="rounded-lg bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                        {task.category}
                      </span>
                    </div>
                    {task.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-[var(--tf-text-muted)]">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold capitalize ${
                      PRIORITY_BADGE[task.priority]
                    }`}
                  >
                    {task.priority}
                  </span>

                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      STATUS_BADGE[task.status]
                    }`}
                  >
                    {STATUS_LABEL[task.status]}
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tf-text-muted)]">
                    <Calendar className="h-3.5 w-3.5" />
                    {task.due_date || "No date"}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditTaskModal(task)}
                      className="rounded-xl p-2 text-[var(--tf-text-muted)] transition hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-500/15"
                      aria-label={`Edit ${task.title}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeleteTask(task)}
                      className="rounded-xl p-2 text-[var(--tf-text-muted)] transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15"
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
