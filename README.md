# Taskora — Smart Todo & Productivity Management System

A full-stack SaaS productivity application featuring a 3-column drag-and-drop Kanban board, monthly calendar, task analytics, persistent quick notes, and a Pomodoro focus timer.

## Tech Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS v4, Lucide React
- **Backend**: Python, FastAPI, Pydantic v2, HTTPX
- **Database & Auth**: Supabase PostgreSQL (with Row Level Security) & Supabase Authentication

## Project Structure

```text
taskflow-todo/
├── supabase/
│   └── schema.sql            # PostgreSQL tables (todos, notes), triggers, and RLS policies
├── backend/
│   ├── main.py               # FastAPI routes (/health, /todos, /notes) & CORS
│   ├── database.py           # Supabase token verification & PostgREST queries
│   ├── models.py             # Pydantic schemas with status/completed synchronization
│   ├── requirements.txt      # Python dependencies
│   ├── .env.example          # Backend environment template
│   └── tests/test_api.py     # Backend API tests
└── frontend/
    ├── app/                  # Next.js App Router pages (login, signup, dashboard, tasks, calendar, overview, notes, settings)
    ├── components/           # UI components (KanbanBoard, TaskModal, RightPanel, Sidebar, Topbar, etc.)
    ├── context/              # AuthContext, TaskContext, ThemeContext
    ├── lib/                  # Supabase client, FastAPI client, TypeScript types
    └── .env.local.example    # Frontend environment template
```

## 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard, paste the contents of `supabase/schema.sql`, and run it. This creates `public.todos` and `public.notes` with Row Level Security policies so every user only accesses their own data.
3. In **Project Settings -> API**, copy your **Project URL** and **anon public key**.

## 2. Configure Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Frontend (`frontend/.env.local`)

Copy `frontend/.env.local.example` to `frontend/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

> **Security note:** Never place `SUPABASE_SERVICE_ROLE_KEY` in `frontend/.env.local`.

## 3. Install & Run Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

python -m pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Run backend tests:

```bash
pytest -v
```

## 4. Install & Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
