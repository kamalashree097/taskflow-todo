"use client";

import React from "react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  GripVertical,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Todo, TodoStatus } from "@/lib/types";

interface TaskCardProps {
  task: Todo;
  onEdit: (task: Todo) => void;
  onDelete: (task: Todo) => void;
  onMoveStatus: (taskId: string, status: TodoStatus) => Promise<void>;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
}

const PRIORITY_STYLES = {
  high: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  medium:
    "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
  low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
};

const STATUS_LABELS: Record<TodoStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onMoveStatus,
  onDragStart,
}: TaskCardProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const isOverdue =
    Boolean(task.due_date) && !task.completed && (task.due_date ?? "") < todayIso;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      className="group cursor-grab rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md active:cursor-grabbing dark:hover:border-violet-500/50"
    >
      {/* Top Row: Category + Priority + Actions */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-lg bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
            {task.category || "General"}
          </span>
          <span
            className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-semibold capitalize ${
              PRIORITY_STYLES[task.priority]
            }`}
          >
            {task.priority}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span
            className="hidden text-[var(--tf-text-muted)] opacity-40 group-hover:opacity-100 sm:inline-flex"
            title="Drag to move column"
          >
            <GripVertical className="h-4 w-4" />
          </span>
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-lg p-1.5 text-[var(--tf-text-muted)] transition hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-500/15 dark:hover:text-violet-300"
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-lg p-1.5 text-[var(--tf-text-muted)] transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
            aria-label={`Delete ${task.title}`}
            title="Delete task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <h4
        className={`mt-3 text-sm font-bold leading-snug ${
          task.completed
            ? "text-[var(--tf-text-muted)] line-through"
            : "text-[var(--tf-text)]"
        }`}
      >
        {task.title}
      </h4>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--tf-text-muted)]">
          {task.description}
        </p>
      )}

      {/* Footer: Due Date + Status + Quick Transition */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tf-border)] pt-3">
        <div className="flex items-center gap-2 text-[11px] font-medium">
          <span
            className={`inline-flex items-center gap-1 ${
              isOverdue
                ? "font-semibold text-rose-600 dark:text-rose-400"
                : "text-[var(--tf-text-muted)]"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {task.due_date ? task.due_date : "No due date"}
          </span>
          <span className="text-[var(--tf-border)]">•</span>
          <span className="text-[var(--tf-text-muted)]">
            {STATUS_LABELS[task.status]}
          </span>
        </div>

        {/* Accessible / Mobile Quick Status Controls */}
        <div className="flex items-center gap-1">
          {task.status === "todo" && (
            <button
              type="button"
              onClick={() => void onMoveStatus(task.id, "in_progress")}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--tf-surface-subtle)] px-2 py-1 text-[11px] font-semibold text-violet-600 transition hover:bg-violet-100 dark:text-violet-300 dark:hover:bg-violet-500/20"
              title="Move to In Progress"
            >
              <span>Start</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          )}
          {task.status === "in_progress" && (
            <button
              type="button"
              onClick={() => void onMoveStatus(task.id, "completed")}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
              title="Mark as Completed"
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>Done</span>
            </button>
          )}
          {task.status === "completed" && (
            <button
              type="button"
              onClick={() => void onMoveStatus(task.id, "todo")}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--tf-surface-subtle)] px-2 py-1 text-[11px] font-semibold text-[var(--tf-text-muted)] transition hover:bg-violet-100 hover:text-violet-700 dark:hover:bg-violet-500/20 dark:hover:text-violet-300"
              title="Reopen task to To Do"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reopen</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
