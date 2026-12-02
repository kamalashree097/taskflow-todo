"use client";

import React from "react";
import { MiniCalendar } from "./MiniCalendar";
import { ProductivityWidget } from "./ProductivityWidget";
import { QuickNotesWidget } from "./QuickNotesWidget";
import { FocusTimerWidget } from "./FocusTimerWidget";

export function RightPanel() {
  return (
    <aside className="flex flex-col gap-5">
      <MiniCalendar />
      <ProductivityWidget />
      <QuickNotesWidget />
      <FocusTimerWidget />
    </aside>
  );
}
