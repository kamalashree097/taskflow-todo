"use client";

import React, { createContext, useContext, useState } from "react";
import { AuthGuard } from "./AuthGuard";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { TaskModal } from "./TaskModal";
import { ConfirmModal } from "./ConfirmModal";
import { useTasks } from "@/context/TaskContext";
import { Todo, TodoCreatePayload, TodoStatus } from "@/lib/types";

interface ModalControlContextValue {
  openCreateTaskModal: (options?: { status?: TodoStatus; dueDate?: string }) => void;
  openEditTaskModal: (task: Todo) => void;
  requestDeleteTask: (task: Todo) => void;
}

const ModalControlContext = createContext<ModalControlContextValue | undefined>(undefined);

export function useTaskModals() {
  const ctx = useContext(ModalControlContext);
  if (!ctx) {
    throw new Error("useTaskModals must be used inside AppShell");
  }
  return ctx;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { createTodo, updateTodo, deleteTodo } = useTasks();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Todo | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TodoStatus>("todo");
  const [defaultDueDate, setDefaultDueDate] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Todo | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreateTaskModal = (options?: { status?: TodoStatus; dueDate?: string }) => {
    setEditingTask(null);
    setDefaultStatus(options?.status ?? "todo");
    setDefaultDueDate(options?.dueDate ?? "");
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Todo) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const requestDeleteTask = (task: Todo) => {
    setDeleteTarget(task);
  };

  const handleTaskSubmit = async (payload: TodoCreatePayload, existingId?: string) => {
    if (existingId) {
      await updateTodo(existingId, payload);
    } else {
      await createTodo(payload);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteTodo(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AuthGuard>
      <ModalControlContext.Provider
        value={{ openCreateTaskModal, openEditTaskModal, requestDeleteTask }}
      >
        <div className="min-h-screen bg-[var(--tf-bg)] text-[var(--tf-text)]">
          <Sidebar
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <div className="flex min-h-screen flex-col lg:pl-64">
            <Topbar
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onOpenAddTask={() => openCreateTaskModal()}
            />

            <main className="flex-1 p-4 sm:p-6">{children}</main>
          </div>

          <TaskModal
            open={taskModalOpen}
            initialTask={editingTask}
            defaultStatus={defaultStatus}
            defaultDueDate={defaultDueDate}
            onClose={() => setTaskModalOpen(false)}
            onSubmit={handleTaskSubmit}
          />

          <ConfirmModal
            open={Boolean(deleteTarget)}
            title="Delete this task?"
            description={
              deleteTarget
                ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
                : ""
            }
            confirmLabel="Delete Task"
            loading={deleting}
            onConfirm={handleConfirmDelete}
            onCancel={() => setDeleteTarget(null)}
          />
        </div>
      </ModalControlContext.Provider>
    </AuthGuard>
  );
}
