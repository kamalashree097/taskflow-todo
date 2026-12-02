"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Flag, FolderKanban, Loader2, X } from "lucide-react";
import { Todo, TodoCreatePayload, TodoPriority, TodoStatus } from "@/lib/types";

const PRESET_CATEGORIES = [
  "Work",
  "Personal",
  "Design",
  "Engineering",
  "Marketing",
  "Study",
  "Health",
  "General",
];

interface TaskModalProps {
  open: boolean;
  initialTask?: Todo | null;
  defaultStatus?: TodoStatus;
  defaultDueDate?: string;
  onClose: () => void;
  onSubmit: (payload: TodoCreatePayload, existingId?: string) => Promise<void>;
}

export function TaskModal({
  open,
  initialTask,
  defaultStatus = "todo",
  defaultDueDate = "",
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Work");
  const [priority, setPriority] = useState<TodoPriority>("medium");
  const [status, setStatus] = useState<TodoStatus>("todo");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description || "");
      setCategory(initialTask.category || "General");
      setPriority(initialTask.priority);
      setStatus(initialTask.status);
      setDueDate(initialTask.due_date || "");
    } else {
      setTitle("");
      setDescription("");
      setCategory("Work");
      setPriority("medium");
      setStatus(defaultStatus);
      setDueDate(defaultDueDate);
    }
    setError(null);
    setSubmitting(false);
  }, [open, initialTask, defaultStatus, defaultDueDate]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Task title is required.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(
        {
          title: trimmedTitle,
          description: description.trim(),
          category: category.trim() || "General",
          priority,
          status,
          due_date: dueDate ? dueDate : null,
        },
        initialTask?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--tf-border)] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--tf-text)]">
              {initialTask ? "Edit Task" : "Create New Task"}
            </h2>
            <p className="text-xs text-[var(--tf-text-muted)]">
              {initialTask
                ? "Update task details and sync changes to your workspace."
                : "Add a task to your Taskflow board and track progress."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl p-2 text-[var(--tf-text-muted)] transition hover:bg-[var(--tf-surface-subtle)]"
            aria-label="Close task dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Finalize Q4 product roadmap"
              maxLength={200}
              required
              autoFocus
              className="w-full rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--tf-text)] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, subtasks, or links..."
              rows={3}
              maxLength={2000}
              className="w-full resize-none rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--tf-text)] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                <FolderKanban className="h-3.5 w-3.5 text-violet-500" />
                Category
              </label>
              <input
                list="taskflow-categories"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Work, Design, Personal..."
                maxLength={60}
                className="w-full rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--tf-text)] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
              <datalist id="taskflow-categories">
                {PRESET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                <Calendar className="h-3.5 w-3.5 text-violet-500" />
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--tf-text)] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                <Flag className="h-3.5 w-3.5 text-violet-500" />
                Priority
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["low", "medium", "high"] as TodoPriority[]).map((level) => {
                  const active = priority === level;
                  const activeClasses =
                    level === "high"
                      ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                      : level === "medium"
                      ? "border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                      : "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300";

                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriority(level)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-semibold capitalize transition ${
                        active
                          ? activeClasses
                          : "border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] text-[var(--tf-text-muted)] hover:border-violet-300"
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--tf-text-muted)]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TodoStatus)}
                className="w-full rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2.5 text-sm font-medium text-[var(--tf-text)] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--tf-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-[var(--tf-border)] px-4 py-2.5 text-sm font-semibold text-[var(--tf-text)] transition hover:bg-[var(--tf-surface-subtle)] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {initialTask ? "Save Changes" : "Save Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
