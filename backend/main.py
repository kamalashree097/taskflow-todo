import os
from typing import List
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from database import (
    AuthenticatedUser,
    delete_user_row,
    fetch_user_rows,
    insert_user_row,
    update_user_row,
    verify_supabase_token,
)
from models import (
    NoteCreate,
    NoteResponse,
    NoteUpdate,
    TodoCreate,
    TodoResponse,
    TodoUpdate,
)

from pathlib import Path

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env", override=True)

app = FastAPI(
    title="Taskflow API",
    description="FastAPI backend for Taskflow Smart Todo & Productivity Management System",
    version="1.0.0",
)

raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> AuthenticatedUser:
    if not credentials or credentials.scheme.lower() != "bearer" or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization Bearer token.",
        )
    return await verify_supabase_token(credentials.credentials)


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "taskflow-backend"}


# ==========================================
# TODOS ENDPOINTS
# ==========================================
@app.get("/todos", response_model=List[TodoResponse])
async def list_todos(current_user: AuthenticatedUser = Depends(get_current_user)):
    return await fetch_user_rows("todos", current_user, order="created_at.desc")


@app.post("/todos", response_model=TodoResponse, status_code=status.HTTP_201_CREATED)
async def create_todo(
    payload: TodoCreate,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    data = payload.model_dump(mode="json")
    return await insert_user_row("todos", current_user, data)


@app.patch("/todos/{todo_id}", response_model=TodoResponse)
async def update_todo(
    todo_id: str,
    payload: TodoUpdate,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    data = payload.model_dump(mode="json", exclude_unset=True)
    # Ensure status and completed remain synchronized in the persisted payload
    if "status" in data or "completed" in data:
        data["status"] = payload.status.value if payload.status else "todo"
        data["completed"] = bool(payload.completed)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided to update.",
        )
    return await update_user_row("todos", todo_id, current_user, data)


@app.delete("/todos/{todo_id}")
async def delete_todo(
    todo_id: str,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    await delete_user_row("todos", todo_id, current_user)
    return {"deleted": True, "id": todo_id}


# ==========================================
# NOTES ENDPOINTS
# ==========================================
@app.get("/notes", response_model=List[NoteResponse])
async def list_notes(current_user: AuthenticatedUser = Depends(get_current_user)):
    rows = await fetch_user_rows("notes", current_user, order="updated_at.desc")
    rows.sort(key=lambda r: bool(r.get("pinned", False)), reverse=True)
    return rows


@app.post("/notes", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
async def create_note(
    payload: NoteCreate,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    data = payload.model_dump(mode="json")
    return await insert_user_row("notes", current_user, data)


@app.patch("/notes/{note_id}", response_model=NoteResponse)
async def update_note(
    note_id: str,
    payload: NoteUpdate,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    data = payload.model_dump(mode="json", exclude_unset=True)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided to update.",
        )
    return await update_user_row("notes", note_id, current_user, data)


@app.delete("/notes/{note_id}")
async def delete_note(
    note_id: str,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    await delete_user_row("notes", note_id, current_user)
    return {"deleted": True, "id": note_id}
