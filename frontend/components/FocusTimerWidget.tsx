"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { useToast } from "./ToastProvider";

type TimerMode = "focus" | "short" | "long";

const MODE_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

export function FocusTimerWidget() {
  const { showToast } = useToast();
  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODE_DURATIONS.focus);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          showToast(
            mode === "focus"
              ? "Focus session complete! Time for a short break."
              : "Break complete! Ready to focus again.",
            "success"
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, mode, showToast]);

  const switchMode = (nextMode: TimerMode) => {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODE_DURATIONS[nextMode]);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(MODE_DURATIONS[mode]);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const total = MODE_DURATIONS[mode];
  const progress = Math.round(((total - secondsLeft) / total) * 100);

  return (
    <div className="rounded-3xl border border-[var(--tf-border)] bg-gradient-to-br from-violet-600 to-purple-700 p-5 text-white shadow-lg shadow-violet-600/20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-violet-200" />
          <h3 className="text-sm font-bold">Focus Timer</h3>
        </div>
        <div className="flex rounded-xl bg-white/15 p-0.5 text-[11px] font-semibold">
          {(
            [
              { id: "focus", label: "25m" },
              { id: "short", label: "5m" },
              { id: "long", label: "15m" },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => switchMode(preset.id)}
              className={`rounded-lg px-2 py-0.5 transition ${
                mode === preset.id
                  ? "bg-white text-violet-700 shadow-xs"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="my-4 text-center">
        <p className="text-4xl font-extrabold tracking-tight tabular-nums">
          {mins}:{secs}
        </p>
        <p className="mt-1 text-xs font-medium text-violet-200">
          {mode === "focus"
            ? "Deep Focus Session"
            : mode === "short"
            ? "Short Break"
            : "Long Break"}
        </p>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-white transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
        >
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              Start
            </>
          )}
        </button>
        <button
          type="button"
          onClick={resetTimer}
          className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15 text-white transition hover:bg-white/25"
          aria-label="Reset focus timer"
          title="Reset timer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
