import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional
import httpx
from dotenv import load_dotenv
from fastapi import HTTPException, status

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env", override=True)


@dataclass
class AuthenticatedUser:
    id: str
    email: Optional[str]
    access_token: str


def get_supabase_config() -> tuple[str, str]:
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    anon_key = os.getenv("SUPABASE_ANON_KEY", "").strip()

    if (
        not url
        or not anon_key
        or "your-project-id" in url
        or "your-supabase-anon-key" in anon_key
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Backend Supabase credentials are not configured. "
                "Create backend/.env from backend/.env.example with valid SUPABASE_URL and SUPABASE_ANON_KEY."
            ),
        )
    return url, anon_key


def _auth_headers(anon_key: str, access_token: str, prefer_return: bool = False) -> Dict[str, str]:
    headers = {
        "apikey": anon_key,
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }
    if prefer_return:
        headers["Prefer"] = "return=representation"
    return headers


def _extract_error_message(response: httpx.Response, fallback: str) -> str:
    try:
        payload = response.json()
        if isinstance(payload, dict):
            return (
                payload.get("message")
                or payload.get("error_description")
                or payload.get("msg")
                or payload.get("hint")
                or fallback
            )
    except Exception:
        pass
    return fallback


async def verify_supabase_token(access_token: str) -> AuthenticatedUser:
    supabase_url, anon_key = get_supabase_config()

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{supabase_url}/auth/v1/user",
                headers={
                    "apikey": anon_key,
                    "Authorization": f"Bearer {access_token}",
                },
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Unable to reach Supabase authentication service: {exc}",
        ) from exc

    if response.status_code in (401, 403):
        msg = _extract_error_message(
            response, "Authentication token expired or invalid. Please log in again."
        )
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=msg)

    if response.status_code >= 400:
        msg = _extract_error_message(response, "Failed to verify authentication token.")
        raise HTTPException(status_code=response.status_code, detail=msg)

    data = response.json()
    user_id = data.get("id")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated user payload missing user ID.",
        )
    return AuthenticatedUser(
        id=user_id,
        email=data.get("email"),
        access_token=access_token,
    )


async def fetch_user_rows(
    table: str,
    user: AuthenticatedUser,
    order: str = "created_at.desc",
) -> List[Dict[str, Any]]:
    supabase_url, anon_key = get_supabase_config()
    params = {
        "select": "*",
        "user_id": f"eq.{user.id}",
        "order": order,
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{supabase_url}/rest/v1/{table}",
                headers=_auth_headers(anon_key, user.access_token),
                params=params,
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection error: {exc}",
        ) from exc

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_extract_error_message(
                response,
                f"Database permission denied accessing {table}. Ensure supabase/schema.sql and table GRANTs are applied.",
            ),
        )

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=_extract_error_message(response, f"Failed to fetch {table} from Supabase."),
        )
    return response.json()


async def insert_user_row(
    table: str,
    user: AuthenticatedUser,
    payload: Dict[str, Any],
) -> Dict[str, Any]:
    supabase_url, anon_key = get_supabase_config()
    row_data = {**payload, "user_id": user.id}

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{supabase_url}/rest/v1/{table}",
                headers=_auth_headers(anon_key, user.access_token, prefer_return=True),
                json=row_data,
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection error: {exc}",
        ) from exc

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_extract_error_message(
                response,
                f"Database permission denied creating record in {table}.",
            ),
        )

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST
            if response.status_code < 500
            else status.HTTP_502_BAD_GATEWAY,
            detail=_extract_error_message(response, f"Failed to create record in {table}."),
        )

    rows = response.json()
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Supabase did not return the created record.",
        )
    return rows[0]


async def update_user_row(
    table: str,
    row_id: str,
    user: AuthenticatedUser,
    payload: Dict[str, Any],
) -> Dict[str, Any]:
    supabase_url, anon_key = get_supabase_config()
    params = {
        "id": f"eq.{row_id}",
        "user_id": f"eq.{user.id}",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.patch(
                f"{supabase_url}/rest/v1/{table}",
                headers=_auth_headers(anon_key, user.access_token, prefer_return=True),
                params=params,
                json=payload,
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection error: {exc}",
        ) from exc

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_extract_error_message(
                response,
                f"Database permission denied updating record in {table}.",
            ),
        )

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST
            if response.status_code < 500
            else status.HTTP_502_BAD_GATEWAY,
            detail=_extract_error_message(response, f"Failed to update record in {table}."),
        )

    rows = response.json()
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found or you do not have permission to update it.",
        )
    return rows[0]


async def delete_user_row(
    table: str,
    row_id: str,
    user: AuthenticatedUser,
) -> None:
    supabase_url, anon_key = get_supabase_config()
    params = {
        "id": f"eq.{row_id}",
        "user_id": f"eq.{user.id}",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.delete(
                f"{supabase_url}/rest/v1/{table}",
                headers=_auth_headers(anon_key, user.access_token, prefer_return=True),
                params=params,
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection error: {exc}",
        ) from exc

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=_extract_error_message(
                response,
                f"Database permission denied deleting record in {table}.",
            ),
        )

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST
            if response.status_code < 500
            else status.HTTP_502_BAD_GATEWAY,
            detail=_extract_error_message(response, f"Failed to delete record in {table}."),
        )

    rows = response.json()
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Record not found or you do not have permission to delete it.",
        )
