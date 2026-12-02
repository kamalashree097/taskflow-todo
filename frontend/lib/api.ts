import { supabase, isSupabaseConfigured } from "./supabase";
import {
  Note,
  NoteCreatePayload,
  NoteUpdatePayload,
  Todo,
  TodoCreatePayload,
  TodoUpdatePayload,
} from "./types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function getAccessToken(): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new ApiError(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in frontend/.env.local.",
      503
    );
  }
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.access_token) {
    throw new ApiError("Your session has expired. Please log in again.", 401);
  }
  return data.session.access_token;
}

async function requestWithAuth<T>(
  path: string,
  options: RequestInit = {},
  retryOnAuthFailure = true
): Promise<T> {
  const token = await getAccessToken();

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      `Unable to connect to the Taskflow API at ${API_BASE_URL}. Make sure the FastAPI backend is running and CORS allows this origin.`,
      0
    );
  }

  // Automatically attempt a single session refresh if the access token expired
  if (response.status === 401 && retryOnAuthFailure) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    if (refreshed.session?.access_token) {
      return requestWithAuth<T>(path, options, false);
    }
  }

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (typeof errBody?.detail === "string") {
        detail = errBody.detail;
      } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
        detail = errBody.detail[0].msg;
      }
    } catch {
      // Ignore JSON parse failures on non-JSON error responses
    }
    throw new ApiError(detail, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const taskflowApi = {
  // Todos
  listTodos: () => requestWithAuth<Todo[]>("/todos"),
  createTodo: (payload: TodoCreatePayload) =>
    requestWithAuth<Todo>("/todos", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTodo: (todoId: string, payload: TodoUpdatePayload) =>
    requestWithAuth<Todo>(`/todos/${todoId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteTodo: (todoId: string) =>
    requestWithAuth<{ deleted: boolean; id: string }>(`/todos/${todoId}`, {
      method: "DELETE",
    }),

  // Notes
  listNotes: () => requestWithAuth<Note[]>("/notes"),
  createNote: (payload: NoteCreatePayload) =>
    requestWithAuth<Note>("/notes", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateNote: (noteId: string, payload: NoteUpdatePayload) =>
    requestWithAuth<Note>(`/notes/${noteId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteNote: (noteId: string) =>
    requestWithAuth<{ deleted: boolean; id: string }>(`/notes/${noteId}`, {
      method: "DELETE",
    }),
};
