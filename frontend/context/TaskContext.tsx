"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, taskflowApi } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import {
  Note,
  NoteCreatePayload,
  NoteUpdatePayload,
  Todo,
  TodoCreatePayload,
  TodoStatus,
  TodoUpdatePayload,
} from "@/lib/types";
import { useAuth } from "./AuthContext";
import { useToast } from "@/components/ToastProvider";

interface TaskContextValue {
  todos: Todo[];
  notes: Note[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  refreshAll: () => Promise<void>;
  createTodo: (payload: TodoCreatePayload) => Promise<Todo>;
  updateTodo: (todoId: string, payload: TodoUpdatePayload) => Promise<Todo>;
  moveTodoStatus: (todoId: string, status: TodoStatus) => Promise<void>;
  deleteTodo: (todoId: string) => Promise<void>;
  createNote: (payload: NoteCreatePayload) => Promise<Note>;
  updateNote: (noteId: string, payload: NoteUpdatePayload) => Promise<Note>;
  deleteNote: (noteId: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const { user, isConfigured, signOut } = useAuth();
  const { showToast } = useToast();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleApiError = useCallback(
    async (err: unknown, fallbackMessage: string) => {
      if (err instanceof ApiError && err.status === 401) {
        const { data, error: userErr } = await supabase.auth.getUser();
        if (userErr || !data.user) {
          showToast("Your session expired. Please log in again.", "error");
          await signOut();
          return;
        }
      }
      const message = err instanceof Error ? err.message : fallbackMessage;
      setError(message);
      showToast(message, "error");
    },
    [showToast, signOut]
  );

  const refreshAll = useCallback(async () => {
    if (!user || !isConfigured) {
      setTodos([]);
      setNotes([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [fetchedTodos, fetchedNotes] = await Promise.all([
        taskflowApi.listTodos(),
        taskflowApi.listNotes(),
      ]);
      setTodos(fetchedTodos);
      setNotes(fetchedNotes);
    } catch (err) {
      await handleApiError(err, "Failed to load your tasks and notes.");
    } finally {
      setLoading(false);
    }
  }, [user, isConfigured, handleApiError]);

  useEffect(() => {
    if (user && isConfigured) {
      void refreshAll();
    } else {
      setTodos([]);
      setNotes([]);
      setError(null);
    }
  }, [user, isConfigured, refreshAll]);

  const createTodo = useCallback(
    async (payload: TodoCreatePayload) => {
      const created = await taskflowApi.createTodo(payload);
      setTodos((prev) => [created, ...prev]);
      showToast("Task created successfully.", "success");
      return created;
    },
    [showToast]
  );

  const updateTodo = useCallback(
    async (todoId: string, payload: TodoUpdatePayload) => {
      const updated = await taskflowApi.updateTodo(todoId, payload);
      setTodos((prev) => prev.map((t) => (t.id === todoId ? updated : t)));
      showToast("Task updated.", "success");
      return updated;
    },
    [showToast]
  );

  const moveTodoStatus = useCallback(
    async (todoId: string, status: TodoStatus) => {
      const previous = todos;
      const completed = status === "completed";

      // Optimistic update for snappy Kanban drag-and-drop
      setTodos((prev) =>
        prev.map((t) => (t.id === todoId ? { ...t, status, completed } : t))
      );

      try {
        const updated = await taskflowApi.updateTodo(todoId, { status, completed });
        setTodos((prev) => prev.map((t) => (t.id === todoId ? updated : t)));
        const label =
          status === "todo"
            ? "To Do"
            : status === "in_progress"
            ? "In Progress"
            : "Completed";
        showToast(`Moved task to ${label}.`, "success");
      } catch (err) {
        setTodos(previous);
        await handleApiError(err, "Failed to move task status.");
        throw err;
      }
    },
    [todos, showToast, handleApiError]
  );

  const deleteTodo = useCallback(
    async (todoId: string) => {
      const previous = todos;
      setTodos((prev) => prev.filter((t) => t.id !== todoId));
      try {
        await taskflowApi.deleteTodo(todoId);
        showToast("Task deleted.", "success");
      } catch (err) {
        setTodos(previous);
        await handleApiError(err, "Failed to delete task.");
        throw err;
      }
    },
    [todos, showToast, handleApiError]
  );

  const createNote = useCallback(
    async (payload: NoteCreatePayload) => {
      const created = await taskflowApi.createNote(payload);
      setNotes((prev) => [created, ...prev]);
      showToast("Note saved.", "success");
      return created;
    },
    [showToast]
  );

  const updateNote = useCallback(
    async (noteId: string, payload: NoteUpdatePayload) => {
      const updated = await taskflowApi.updateNote(noteId, payload);
      setNotes((prev) => prev.map((n) => (n.id === noteId ? updated : n)));
      showToast("Note updated.", "success");
      return updated;
    },
    [showToast]
  );

  const deleteNote = useCallback(
    async (noteId: string) => {
      const previous = notes;
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      try {
        await taskflowApi.deleteNote(noteId);
        showToast("Note deleted.", "success");
      } catch (err) {
        setNotes(previous);
        await handleApiError(err, "Failed to delete note.");
        throw err;
      }
    },
    [notes, showToast, handleApiError]
  );

  return (
    <TaskContext.Provider
      value={{
        todos,
        notes,
        loading,
        error,
        searchQuery,
        setSearchQuery,
        refreshAll,
        createTodo,
        updateTodo,
        moveTodoStatus,
        deleteTodo,
        createNote,
        updateNote,
        deleteNote,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return ctx;
}
