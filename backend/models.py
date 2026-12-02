from datetime import date, datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field, field_validator, model_validator


class PriorityEnum(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class StatusEnum(str, Enum):
    todo = "todo"
    in_progress = "in_progress"
    completed = "completed"


class NoteColorEnum(str, Enum):
    lavender = "lavender"
    white = "white"
    amber = "amber"
    mint = "mint"
    sky = "sky"


class TodoBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)
    category: str = Field(default="General", min_length=1, max_length=60)
    priority: PriorityEnum = PriorityEnum.medium
    status: StatusEnum = StatusEnum.todo
    completed: Optional[bool] = None
    due_date: Optional[date] = None

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Task title cannot be empty.")
        return cleaned

    @field_validator("category")
    @classmethod
    def clean_category(cls, value: str) -> str:
        cleaned = value.strip()
        return cleaned or "General"

    @field_validator("description", mode="before")
    @classmethod
    def clean_description(cls, value: Optional[str]) -> str:
        if value is None:
            return ""
        return str(value).strip()

    @field_validator("due_date", mode="before")
    @classmethod
    def empty_date_to_none(cls, value):
        if value == "" or value is None:
            return None
        return value


class TodoCreate(TodoBase):
    @model_validator(mode="after")
    def sync_status_and_completed(self) -> "TodoCreate":
        if self.status == StatusEnum.completed:
            self.completed = True
        elif self.completed is True and self.status == StatusEnum.todo:
            self.status = StatusEnum.completed
        else:
            self.completed = self.status == StatusEnum.completed
        return self


class TodoUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    category: Optional[str] = Field(default=None, min_length=1, max_length=60)
    priority: Optional[PriorityEnum] = None
    status: Optional[StatusEnum] = None
    completed: Optional[bool] = None
    due_date: Optional[date] = None

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Task title cannot be empty.")
        return cleaned

    @field_validator("category")
    @classmethod
    def clean_category(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or "General"

    @field_validator("description", mode="before")
    @classmethod
    def clean_description(cls, value):
        if value is None:
            return None
        return str(value).strip()

    @field_validator("due_date", mode="before")
    @classmethod
    def empty_date_to_none(cls, value):
        if value == "":
            return None
        return value

    @model_validator(mode="after")
    def sync_status_and_completed(self) -> "TodoUpdate":
        # Keep `status` and `completed` strictly synchronized whenever either is updated.
        if self.status is not None:
            self.completed = self.status == StatusEnum.completed
        elif self.completed is not None:
            self.status = StatusEnum.completed if self.completed else StatusEnum.todo
        return self


class TodoResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: str = ""
    category: str = "General"
    priority: PriorityEnum = PriorityEnum.medium
    status: StatusEnum = StatusEnum.todo
    completed: bool = False
    due_date: Optional[date] = None
    created_at: datetime
    updated_at: datetime

    @field_validator("description", mode="before")
    @classmethod
    def default_description(cls, value) -> str:
        return "" if value is None else str(value)

    @field_validator("category", mode="before")
    @classmethod
    def default_category(cls, value) -> str:
        if value is None or not str(value).strip():
            return "General"
        return str(value)

    @field_validator("priority", mode="before")
    @classmethod
    def default_priority(cls, value):
        return "medium" if value is None else value

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, value):
        if value is None:
            return "todo"
        if str(value).lower() == "done":
            return "completed"
        return value

    @field_validator("completed", mode="before")
    @classmethod
    def default_completed(cls, value) -> bool:
        return bool(value) if value is not None else False


class NoteCreate(BaseModel):
    title: str = Field(default="Untitled Note", min_length=1, max_length=150)
    content: str = Field(default="", max_length=5000)
    color: NoteColorEnum = NoteColorEnum.lavender
    pinned: bool = False

    @field_validator("title")
    @classmethod
    def clean_title(cls, value: str) -> str:
        cleaned = value.strip()
        return cleaned or "Untitled Note"

    @field_validator("content", mode="before")
    @classmethod
    def clean_content(cls, value) -> str:
        if value is None:
            return ""
        return str(value).strip()


class NoteUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=150)
    content: Optional[str] = Field(default=None, max_length=5000)
    color: Optional[NoteColorEnum] = None
    pinned: Optional[bool] = None

    @field_validator("title")
    @classmethod
    def clean_title(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or "Untitled Note"

    @field_validator("content", mode="before")
    @classmethod
    def clean_content(cls, value):
        if value is None:
            return None
        return str(value).strip()


class NoteResponse(BaseModel):
    id: str
    user_id: str
    title: str
    content: str = ""
    color: NoteColorEnum = NoteColorEnum.lavender
    pinned: bool = False
    created_at: datetime
    updated_at: datetime

    @field_validator("content", mode="before")
    @classmethod
    def default_content(cls, value) -> str:
        return "" if value is None else str(value)

    @field_validator("color", mode="before")
    @classmethod
    def default_color(cls, value):
        return "lavender" if value is None else value

    @field_validator("pinned", mode="before")
    @classmethod
    def default_pinned(cls, value) -> bool:
        return bool(value) if value is not None else False
