from datetime import datetime, timezone
from fastapi.testclient import TestClient
import pytest

import main
from database import AuthenticatedUser

client = TestClient(main.app)

FAKE_USER = AuthenticatedUser(
    id="user-123",
    email="alex@taskflow.app",
    access_token="valid-token",
)

NOW = datetime.now(timezone.utc).isoformat()


def test_health_check():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_cors_preflight_allows_frontend_origin():
    res = client.options(
        "/todos",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Authorization,Content-Type",
        },
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "http://localhost:3000"


def test_create_todo_rejects_blank_title():
    main.app.dependency_overrides[main.get_current_user] = lambda: FAKE_USER
    try:
        res = client.post("/todos", json={"title": "   "})
        assert res.status_code == 422
    finally:
        main.app.dependency_overrides.clear()


def test_todos_requires_auth():
    res = client.get("/todos")
    assert res.status_code == 401
    assert "Authorization" in res.json()["detail"]


def test_create_todo_syncs_completed_from_status(monkeypatch):
    captured = {}

    async def fake_insert(table, user, payload):
        captured["table"] = table
        captured["user_id"] = user.id
        captured["payload"] = payload
        return {
            "id": "todo-1",
            "user_id": user.id,
            **payload,
            "created_at": NOW,
            "updated_at": NOW,
        }

    main.app.dependency_overrides[main.get_current_user] = lambda: FAKE_USER
    monkeypatch.setattr(main, "insert_user_row", fake_insert)

    try:
        res = client.post(
            "/todos",
            json={
                "title": "Launch SaaS UI",
                "description": "Ship Kanban board",
                "category": "Product",
                "priority": "high",
                "status": "completed",
                "due_date": "2026-12-10",
            },
        )
        assert res.status_code == 201
        body = res.json()
        assert body["status"] == "completed"
        assert body["completed"] is True
        assert captured["payload"]["completed"] is True
        assert captured["user_id"] == "user-123"
    finally:
        main.app.dependency_overrides.clear()


def test_patch_todo_syncs_status_and_completed(monkeypatch):
    captured_payloads = []

    async def fake_update(table, row_id, user, payload):
        captured_payloads.append(payload)
        return {
            "id": row_id,
            "user_id": user.id,
            "title": "Sample Task",
            "description": "",
            "category": "General",
            "priority": "medium",
            "status": payload.get("status", "todo"),
            "completed": payload.get("completed", False),
            "due_date": None,
            "created_at": NOW,
            "updated_at": NOW,
        }

    main.app.dependency_overrides[main.get_current_user] = lambda: FAKE_USER
    monkeypatch.setattr(main, "update_user_row", fake_update)

    try:
        # Updating status -> completed must set completed=True
        res1 = client.patch("/todos/todo-1", json={"status": "completed"})
        assert res1.status_code == 200
        assert captured_payloads[-1] == {"status": "completed", "completed": True}

        # Reopening via completed=False must set status="todo"
        res2 = client.patch("/todos/todo-1", json={"completed": False})
        assert res2.status_code == 200
        assert captured_payloads[-1] == {"status": "todo", "completed": False}

        # Moving to in_progress must set completed=False
        res3 = client.patch("/todos/todo-1", json={"status": "in_progress"})
        assert res3.status_code == 200
        assert captured_payloads[-1] == {"status": "in_progress", "completed": False}
    finally:
        main.app.dependency_overrides.clear()


def test_delete_todo_and_notes_crud(monkeypatch):
    async def fake_delete(table, row_id, user):
        return None

    async def fake_fetch(table, user, order="created_at.desc"):
        return [
            {
                "id": "note-1",
                "user_id": user.id,
                "title": "Sprint Ideas",
                "content": "Refine calendar view",
                "color": "lavender",
                "pinned": True,
                "created_at": NOW,
                "updated_at": NOW,
            }
        ]

    main.app.dependency_overrides[main.get_current_user] = lambda: FAKE_USER
    monkeypatch.setattr(main, "delete_user_row", fake_delete)
    monkeypatch.setattr(main, "fetch_user_rows", fake_fetch)

    try:
        del_res = client.delete("/todos/todo-1")
        assert del_res.status_code == 200
        assert del_res.json() == {"deleted": True, "id": "todo-1"}

        notes_res = client.get("/notes")
        assert notes_res.status_code == 200
        assert len(notes_res.json()) == 1
        assert notes_res.json()[0]["title"] == "Sprint Ideas"
    finally:
        main.app.dependency_overrides.clear()
