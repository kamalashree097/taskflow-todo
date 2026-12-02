"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, CircleDot, Clock, Plus } from "lucide-react";
import { useTasks } from "@/context/TaskContext";
import { useTaskModals } from "./AppShell";
import { TaskCard } from "./TaskCard";
import { Todo, TodoStatus } from "@/lib/types";

interface ColumnConfig {
  status: TodoStatus;
  title: string;
  accentDot: string;
  badgeBg: string;
  emptyText: string;
  icon: React.ComponentType<{ className?: string }>;
}

const COLUMNS: ColumnConfig[] = [
  {
    status: "todo",
    title: "To Do",
    accentDot: "bg-violet-500",
    badgeBg:
      "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
    emptyText: "No tasks waiting. Add one to get started!",
    icon: CircleDot,
  },
  {
    status: "in_progress",
    title: "In Progress",
    accentDot: "bg-amber-500",
    badgeBg:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
    emptyText: "Drag an active task here to track focus.",
    icon: Clock,
  },
  {
    status: "completed",
    title: "Completed",
    accentDot: "bg-emerald-500",
    badgeBg:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    emptyText: "Completed tasks will appear here.",
    icon: CheckCircle2,
  },
];

export function KanbanBoard() {
  const { todos, loading, searchQuery, moveTodoStatus } = useTasks();
  const { openCreateTaskModal, openEditTaskModal, requestDeleteTask } = useTaskModals();

  const [dragOverColumn, setDragOverColumn] = useState<TodoStatus | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const filteredTodos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return todos;
    return todos.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query)
    );
  }, [todos, searchQuery]);

  const grouped = useMemo(() => {
    const map: Record<TodoStatus, Todo[]> = {
      todo: [],
      in_progress: [],
      completed: [],
    };
    for (const task of filteredTodos) {
      map[task.status]?.push(task);
    }
    return map;
  }, [filteredTodos]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggingId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent<HTMLElement>, status: TodoStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLElement>, status: TodoStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain") || draggingId;
    setDragOverColumn(null);
    setDraggingId(null);

    if (!taskId) return;
    const task = todos.find((t) => t.id === taskId);
    if (!task || task.status === status) return;
    await moveTodoStatus(taskId, status);
  };

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {COLUMNS.map((col) => {
        const items = grouped[col.status];
        const isOver = dragOverColumn === col.status;

        return (
          <section
            key={col.status}
            onDragOver={(e) => handleDragOver(e, col.status)}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={(e) => void handleDrop(e, col.status)}
            className={`flex min-h-[380px] flex-col rounded-3xl border p-4 transition-all ${
              isOver
                ? "border-violet-400 bg-violet-50/70 ring-2 ring-violet-400/30 dark:border-violet-500 dark:bg-violet-500/10"
                : "border-[var(--tf-border)] bg-[var(--tf-surface-subtle)]/80"
            }`}
          >
            {/* Column Header */}
            <div className="mb-4 flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2.5">
                <span className={`h-2.5 w-2.5 rounded-full ${col.accentDot}`} />
                <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--tf-text)]">
                  {col.title}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${col.badgeBg}`}
                >
                  {items.length}
                </span>
              </div>

              {col.status === "todo" && (
                <button
                  type="button"
                  onClick={() => openCreateTaskModal({ status: "todo" })}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--tf-surface)] px-2.5 py-1.5 text-xs font-semibold text-violet-600 shadow-xs transition hover:bg-violet-600 hover:text-white dark:text-violet-300"
                  title="Add task to To Do"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              )}
            </div>

            {/* Cards Stack */}
            <div className="flex flex-1 flex-col gap-3">
              {loading && todos.length === 0 ? (
                <>
                  <div className="h-28 animate-pulse rounded-2xl bg-[var(--tf-surface)] opacity-70" />
                  <div className="h-28 animate-pulse rounded-2xl bg-[var(--tf-surface)] opacity-50" />
                </>
              ) : items.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--tf-border)] px-4 py-8 text-center">
                  <col.icon className="mb-2 h-6 w-6 text-[var(--tf-text-muted)] opacity-50" />
                  <p className="text-xs font-medium text-[var(--tf-text-muted)]">
                    {searchQuery
                      ? "No matching tasks in this column."
                      : col.emptyText}
                  </p>
                  {col.status === "todo" && !searchQuery && (
                    <button
                      type="button"
                      onClick={() => openCreateTaskModal({ status: "todo" })}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add New Task
                    </button>
                  )}
                </div>
              ) : (
                items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={openEditTaskModal}
                    onDelete={requestDeleteTask}
                    onMoveStatus={moveTodoStatus}
                    onDragStart={handleDragStart}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
