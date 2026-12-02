"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useTasks } from "@/context/TaskContext";
import { useTaskModals } from "./AppShell";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function formatIsoDate(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(
    2,
    "0"
  )}`;
}

export function MiniCalendar() {
  const { todos } = useTasks();
  const { openCreateTaskModal, openEditTaskModal } = useTaskModals();

  const today = new Date();
  const todayIso = formatIsoDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const tasksByDate = useMemo(() => {
    const map: Record<string, typeof todos> = {};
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

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedTasks = tasksByDate[selectedDate] ?? [];

  return (
    <div className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-5 shadow-xs">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-[var(--tf-text)]">{monthLabel}</h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            className="rounded-xl p-1.5 text-[var(--tf-text-muted)] transition hover:bg-[var(--tf-surface-subtle)]"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="rounded-xl p-1.5 text-[var(--tf-text-muted)] transition hover:bg-[var(--tf-surface-subtle)]"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold text-[var(--tf-text-muted)]">
        {WEEKDAYS.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {Array.from({ length: firstDayOffset }).map((_, idx) => (
          <span key={`empty-${idx}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const iso = formatIsoDate(viewYear, viewMonth, day);
          const isToday = iso === todayIso;
          const isSelected = iso === selectedDate;
          const hasTasks = Boolean(tasksByDate[iso]?.length);

          return (
            <button
              key={iso}
              type="button"
              onClick={() => setSelectedDate(iso)}
              className={`relative flex h-8 flex-col items-center justify-center rounded-xl font-semibold transition ${
                isSelected
                  ? "bg-violet-600 text-white shadow-sm shadow-violet-600/25"
                  : isToday
                  ? "border border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                  : "text-[var(--tf-text)] hover:bg-[var(--tf-surface-subtle)]"
              }`}
            >
              <span>{day}</span>
              {hasTasks && (
                <span
                  className={`mt-0.5 h-1 w-1 rounded-full ${
                    isSelected ? "bg-white" : "bg-violet-500"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Date Tasks */}
      <div className="mt-4 border-t border-[var(--tf-border)] pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--tf-text)]">
            {selectedDate === todayIso ? "Today's Tasks" : `Tasks on ${selectedDate}`}
          </span>
          <button
            type="button"
            onClick={() => openCreateTaskModal({ dueDate: selectedDate })}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-violet-600 transition hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-500/15"
          >
            <Plus className="h-3 w-3" />
            Add
          </button>
        </div>

        {selectedTasks.length === 0 ? (
          <p className="text-xs text-[var(--tf-text-muted)]">
            No tasks scheduled for this date.
          </p>
        ) : (
          <div className="max-h-32 space-y-1.5 overflow-y-auto pr-1">
            {selectedTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => openEditTaskModal(task)}
                className="flex w-full items-center justify-between gap-2 rounded-xl bg-[var(--tf-surface-subtle)] px-3 py-2 text-left transition hover:bg-violet-50 dark:hover:bg-violet-500/15"
              >
                <span
                  className={`truncate text-xs font-semibold ${
                    task.completed
                      ? "text-[var(--tf-text-muted)] line-through"
                      : "text-[var(--tf-text)]"
                  }`}
                >
                  {task.title}
                </span>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    task.priority === "high"
                      ? "bg-rose-500"
                      : task.priority === "medium"
                      ? "bg-orange-500"
                      : "bg-emerald-500"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
