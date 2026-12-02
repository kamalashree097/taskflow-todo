"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useTasks } from "@/context/TaskContext";
import { useTaskModals } from "@/components/AppShell";
import { Todo } from "@/lib/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toIsoDate(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(
    2,
    "0"
  )}`;
}

export default function CalendarPage() {
  const { todos, moveTodoStatus } = useTasks();
  const { openCreateTaskModal, openEditTaskModal, requestDeleteTask } =
    useTaskModals();

  const today = new Date();
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const tasksByDate = useMemo(() => {
    const map: Record<string, Todo[]> = {};
    for (const task of todos) {
      if (!task.due_date) continue;
      if (!map[task.due_date]) map[task.due_date] = [];
      map[task.due_date].push(task);
    }
    return map;
  }, [todos]);

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(viewYear, viewMonth, 1));

  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDate(todayIso);
  };

  const selectedTasks = tasksByDate[selectedDate] ?? [];

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--tf-text)]">
              Calendar
            </h1>
            <p className="text-sm text-[var(--tf-text-muted)]">
              View scheduled tasks on their due dates and plan your month.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--tf-text)] transition hover:border-violet-400"
          >
            Today
          </button>
          <div className="flex items-center gap-1 rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] p-1">
            <button
              type="button"
              onClick={goPrevMonth}
              className="rounded-xl p-1.5 text-[var(--tf-text-muted)] transition hover:bg-[var(--tf-surface)]"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[135px] text-center text-sm font-bold text-[var(--tf-text)]">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              className="rounded-xl p-1.5 text-[var(--tf-text-muted)] transition hover:bg-[var(--tf-surface)]"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCreateTaskModal({ dueDate: selectedDate })}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-700 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Main Grid: Calendar + Selected Date Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-4 shadow-xs sm:p-6 lg:col-span-8">
          <div className="mb-3 grid grid-cols-7 text-center text-xs font-bold uppercase tracking-wider text-[var(--tf-text-muted)]">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {Array.from({ length: firstDayOffset }).map((_, idx) => (
              <div
                key={`blank-${idx}`}
                className="min-h-[76px] rounded-2xl bg-[var(--tf-surface-subtle)]/40 sm:min-h-[96px]"
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const dayTasks = tasksByDate[iso] ?? [];
              const isToday = iso === todayIso;
              const isSelected = iso === selectedDate;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`flex min-h-[76px] flex-col items-stretch justify-between rounded-2xl border p-1.5 text-left transition sm:min-h-[96px] sm:p-2 ${
                    isSelected
                      ? "border-violet-600 bg-violet-50/70 ring-2 ring-violet-500/20 dark:bg-violet-500/15"
                      : isToday
                      ? "border-violet-300 bg-[var(--tf-surface-subtle)] dark:border-violet-500/40"
                      : "border-[var(--tf-border)] bg-[var(--tf-surface)] hover:border-violet-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold ${
                        isSelected
                          ? "bg-violet-600 text-white"
                          : isToday
                          ? "bg-violet-100 text-violet-700 dark:bg-violet-500/25 dark:text-violet-300"
                          : "text-[var(--tf-text)]"
                      }`}
                    >
                      {day}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 space-y-1">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className={`truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          task.completed
                            ? "bg-emerald-50 text-emerald-700 line-through dark:bg-emerald-500/15 dark:text-emerald-300"
                            : task.priority === "high"
                            ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                            : "bg-violet-100/80 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200"
                        }`}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <p className="px-1 text-[10px] font-semibold text-[var(--tf-text-muted)]">
                        +{dayTasks.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Agenda */}
        <div className="flex flex-col rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-5 shadow-xs lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[var(--tf-border)] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                Selected Date
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold text-[var(--tf-text)]">
                {selectedDate}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openCreateTaskModal({ dueDate: selectedDate })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add for Date
            </button>
          </div>

          <div className="mt-4 flex-1 space-y-3">
            {selectedTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--tf-border)] px-4 py-12 text-center">
                <CalendarDays className="mb-2 h-8 w-8 text-[var(--tf-text-muted)] opacity-40" />
                <p className="text-sm font-bold text-[var(--tf-text)]">
                  No tasks on {selectedDate}
                </p>
                <p className="mt-1 text-xs text-[var(--tf-text-muted)]">
                  Schedule a task for this day using the button above.
                </p>
              </div>
            ) : (
              selectedTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void moveTodoStatus(
                          task.id,
                          task.completed ? "todo" : "completed"
                        )
                      }
                      className="flex items-start gap-2.5 text-left"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-bold ${
                            task.completed
                              ? "text-[var(--tf-text-muted)] line-through"
                              : "text-[var(--tf-text)]"
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="mt-1 text-xs text-[var(--tf-text-muted)]">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditTaskModal(task)}
                        className="rounded-lg p-1.5 text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)] hover:text-violet-600"
                        aria-label={`Edit ${task.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteTask(task)}
                        className="rounded-lg p-1.5 text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)] hover:text-rose-600"
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center gap-2 pl-6">
                    <span className="rounded-md bg-[var(--tf-surface)] px-2 py-0.5 text-[11px] font-semibold text-violet-600 dark:text-violet-300">
                      {task.category}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${
                        task.priority === "high"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                          : task.priority === "medium"
                          ? "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
