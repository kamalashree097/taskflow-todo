"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Loader2, Pencil, Plus, StickyNote, Trash2, X } from "lucide-react";
import { useTasks } from "@/context/TaskContext";
import { Note } from "@/lib/types";

export function QuickNotesWidget() {
  const { notes, createNote, updateNote, deleteNote } = useTasks();

  const [isAdding, setIsAdding] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const resetEditor = () => {
    setIsAdding(false);
    setEditingNote(null);
    setTitle("");
    setContent("");
  };

  const startCreate = () => {
    setEditingNote(null);
    setTitle("");
    setContent("");
    setIsAdding(true);
  };

  const startEdit = (note: Note) => {
    setIsAdding(false);
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!title.trim() && !content.trim()) return;

    setSaving(true);
    try {
      if (editingNote) {
        await updateNote(editingNote.id, {
          title: title.trim() || "Untitled Note",
          content: content.trim(),
        });
      } else {
        await createNote({
          title: title.trim() || "Quick Note",
          content: content.trim(),
          color: "lavender",
        });
      }
      resetEditor();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (noteId: string) => {
    if (deletingId) return;
    setDeletingId(noteId);
    try {
      await deleteNote(noteId);
      if (editingNote?.id === noteId) resetEditor();
    } finally {
      setDeletingId(null);
    }
  };

  const visibleNotes = notes.slice(0, 4);

  return (
    <div className="rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] p-5 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StickyNote className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          <h3 className="text-sm font-bold text-[var(--tf-text)]">Quick Notes</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            href="/notes"
            className="text-xs font-semibold text-[var(--tf-text-muted)] transition hover:text-violet-600"
          >
            View all
          </Link>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition hover:bg-violet-600 hover:text-white dark:bg-violet-500/15 dark:text-violet-300"
            aria-label="Add quick note"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {(isAdding || editingNote) && (
        <form
          onSubmit={handleSave}
          className="mb-3 space-y-2 rounded-2xl border border-violet-200 bg-violet-50/50 p-3 dark:border-violet-500/30 dark:bg-violet-500/10"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            maxLength={150}
            className="w-full rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--tf-text)] outline-none focus:border-violet-500"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a quick thought..."
            rows={2}
            maxLength={5000}
            className="w-full resize-none rounded-xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-3 py-1.5 text-xs text-[var(--tf-text)] outline-none focus:border-violet-500"
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={resetEditor}
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)]"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              Save
            </button>
          </div>
        </form>
      )}

      {visibleNotes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--tf-border)] px-3 py-5 text-center text-xs text-[var(--tf-text-muted)]">
          No notes yet. Click + to capture an idea.
        </p>
      ) : (
        <div className="space-y-2">
          {visibleNotes.map((note) => (
            <div
              key={note.id}
              className="group rounded-2xl bg-[var(--tf-surface-subtle)] p-3 transition hover:bg-violet-50/70 dark:hover:bg-violet-500/10"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-xs font-bold text-[var(--tf-text)]">
                  {note.title}
                </p>
                <div className="flex shrink-0 items-center gap-1 opacity-80 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => startEdit(note)}
                    className="rounded-md p-1 text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)] hover:text-violet-600"
                    aria-label={`Edit ${note.title}`}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(note.id)}
                    disabled={deletingId === note.id}
                    className="rounded-md p-1 text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)] hover:text-rose-600"
                    aria-label={`Delete ${note.title}`}
                  >
                    {deletingId === note.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
              {note.content && (
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--tf-text-muted)]">
                  {note.content}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
