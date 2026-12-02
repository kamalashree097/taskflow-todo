export type TodoPriority = "low" | "medium" | "high";
export type TodoStatus = "todo" | "in_progress" | "completed";
export type NoteColor = "lavender" | "white" | "amber" | "mint" | "sky";

export interface Todo {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  priority: TodoPriority;
  status: TodoStatus;
  completed: boolean;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TodoCreatePayload {
  title: string;
  description?: string;
  category: string;
  priority: TodoPriority;
  status: TodoStatus;
  due_date?: string | null;
}

export interface TodoUpdatePayload {
  title?: string;
  description?: string;
  category?: string;
  priority?: TodoPriority;
  status?: TodoStatus;
  completed?: boolean;
  due_date?: string | null;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  color: NoteColor;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface NoteCreatePayload {
  title: string;
  content: string;
  color?: NoteColor;
  pinned?: boolean;
}

export interface NoteUpdatePayload {
  title?: string;
  content?: string;
  color?: NoteColor;
  pinned?: boolean;
}
