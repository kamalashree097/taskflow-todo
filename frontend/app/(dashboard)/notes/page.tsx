"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Loader2,
  Pencil,
  Pin,
  Plus,
  Search,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import { useTasks } from "@/context/TaskContext";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Note, NoteColor } from "@/lib/types";

const COLOR_STYLES: Record<NoteColor, string> = {
  lavender:
    "border-violet-200 bg-violet-50/70 dark:border-violet-500/30 dark:bg-violet-500/10",
  white:
    "border-[var(--tf-border)] bg-[var(--tf-surface)]",
  amber:
    "border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10",
  mint:
    "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10",
  sky: "border-sky-200 bg-sky-50/70 dark:border-sky-500/30 dark:bg-sky-500/10",
};

export default function NotesPage() {
  const { notes, loading, createNote, updateNote, deleteNote } = useTasks();

  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState<NoteColor>("lavender");
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const openCreate = () => {
    setEditingNote(null);
    setTitle("");
    setContent("");
    setColor("lavender");
    setPinned(false);
    setEditorOpen(true);
  };

  const openEdit = (note: Note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setColor(note.color);
    setPinned(note.pinned);
    setEditorOpen(true);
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
          color,
          pinned,
        });
      } else {
        await createNote({
          title: title.trim() || "Untitled Note",
          content: content.trim(),
          color,
          pinned,
        });
      }
      setEditorOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteNote(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
            <StickyNote className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--tf-text)]">
              Notes
            </h1>
            <p className="text-sm text-[var(--tf-text-muted)]">
              Capture meeting notes, ideas, and checklists synced to Supabase.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tf-text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes..."
              className="rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] py-2.5 pl-10 pr-4 text-sm text-[var(--tf-text)] outline-none focus:border-violet-500"
            />
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-600/20 hover:bg-violet-700"
          >
            <Plus className="h-4 w-4" />
            New Note
          </button>
        </div>
      </div>

      {/* Inline Editor Card */}
      {editorOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border border-violet-300 bg-[var(--tf-surface)] p-6 shadow-md dark:border-violet-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--tf-text)]">
              {editingNote ? "Edit Note" : "Create New Note"}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl p-1.5 text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface-subtle)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            maxLength={150}
            className="w-full rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--tf-text)] outline-none focus:border-violet-500"
          />

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note content here..."
            rows={4}
            maxLength={5000}
            className="w-full resize-y rounded-2xl border border-[var(--tf-border)] bg-[var(--tf-surface-subtle)] px-4 py-3 text-sm text-[var(--tf-text)] outline-none focus:border-violet-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[var(--tf-text-muted)]">
                Color:
              </span>
              {(["lavender", "white", "amber", "mint", "sky"] as NoteColor[]).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-6 w-6 rounded-full border-2 capitalize transition ${
                      c === "lavender"
                        ? "bg-violet-200"
                        : c === "white"
                        ? "bg-white"
                        : c === "amber"
                        ? "bg-amber-200"
                        : c === "mint"
                        ? "bg-emerald-200"
                        : "bg-sky-200"
                    } ${
                      color === c
                        ? "scale-110 border-violet-600 ring-2 ring-violet-400/40"
                        : "border-slate-300"
                    }`}
                    title={c}
                    aria-label={`Select ${c} color`}
                  />
                )
              )}

              <button
                type="button"
                onClick={() => setPinned((p) => !p)}
                className={`ml-2 inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                  pinned
                    ? "border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
                    : "border-[var(--tf-border)] text-[var(--tf-text-muted)]"
                }`}
              >
                <Pin className="h-3.5 w-3.5" />
                {pinned ? "Pinned" : "Pin"}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-xl border border-[var(--tf-border)] px-4 py-2 text-xs font-bold text-[var(--tf-text)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                Save Note
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Notes Grid */}
      {loading && notes.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-44 animate-pulse rounded-3xl bg-[var(--tf-surface)]" />
          <div className="h-44 animate-pulse rounded-3xl bg-[var(--tf-surface)]" />
          <div className="h-44 animate-pulse rounded-3xl bg-[var(--tf-surface)]" />
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--tf-border)] bg-[var(--tf-surface)] px-6 py-16 text-center">
          <StickyNote className="mx-auto mb-3 h-10 w-10 text-violet-400" />
          <h2 className="text-base font-bold text-[var(--tf-text)]">
            No notes found
          </h2>
          <p className="mt-1 text-sm text-[var(--tf-text-muted)]">
            Create your first personal note to keep key ideas close.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700"
          >
            <Plus className="h-4 w-4" />
            Create Note
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className={`flex flex-col justify-between rounded-3xl border p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
                COLOR_STYLES[note.color] || COLOR_STYLES.lavender
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-[var(--tf-text)]">
                    {note.title}
                  </h3>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        void updateNote(note.id, { pinned: !note.pinned })
                      }
                      className={`rounded-lg p-1.5 transition ${
                        note.pinned
                          ? "bg-violet-600 text-white"
                          : "text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)]"
                      }`}
                      aria-label={note.pinned ? "Unpin note" : "Pin note"}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(note)}
                      className="rounded-lg p-1.5 text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)] hover:text-violet-600"
                      aria-label={`Edit ${note.title}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(note)}
                      className="rounded-lg p-1.5 text-[var(--tf-text-muted)] hover:bg-[var(--tf-surface)] hover:text-rose-600"
                      aria-label={`Delete ${note.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--tf-text-muted)]">
                  {note.content || "No content"}
                </p>
              </div>

              <p className="mt-4 border-t border-black/5 pt-2.5 text-[11px] font-medium text-[var(--tf-text-muted)] dark:border-white/5">
                Updated {new Date(note.updated_at).toLocaleDateString()}
              </p>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this note?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"?`
            : ""
        }
        confirmLabel="Delete Note"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
