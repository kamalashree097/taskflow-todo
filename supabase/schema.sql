-- Taskflow Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this script in your Supabase Project -> SQL Editor.

create extension if not exists "pgcrypto";

-- ==========================================
-- 1. TODOS TABLE
-- ==========================================
create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text not null default '',
  category text not null default 'General',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'completed')),
  completed boolean not null default false,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todos_user_id_idx on public.todos(user_id);
create index if not exists todos_due_date_idx on public.todos(due_date);

-- Safe migration if an older todos table already existed without all columns
alter table public.todos
  add column if not exists description text not null default '',
  add column if not exists category text not null default 'General',
  add column if not exists priority text not null default 'medium',
  add column if not exists status text not null default 'todo',
  add column if not exists completed boolean not null default false,
  add column if not exists due_date date,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

update public.todos
set status = case
  when status = 'done' then 'completed'
  when completed = true and status not in ('completed') then 'completed'
  else coalesce(nullif(status, ''), 'todo')
end;

alter table public.todos drop constraint if exists todos_status_check;
alter table public.todos
  add constraint todos_status_check check (status in ('todo', 'in_progress', 'completed'));

alter table public.todos drop constraint if exists todos_priority_check;
alter table public.todos
  add constraint todos_priority_check check (priority in ('low', 'medium', 'high'));

-- ==========================================
-- 2. NOTES TABLE (Quick Notes & Notes Page)
-- ==========================================
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Note',
  content text not null default '',
  color text not null default 'lavender' check (color in ('lavender', 'white', 'amber', 'mint', 'sky')),
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migration if notes table was created earlier without all columns
alter table public.notes
  add column if not exists title text not null default 'Untitled Note',
  add column if not exists content text not null default '',
  add column if not exists color text not null default 'lavender',
  add column if not exists pinned boolean not null default false,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists notes_user_id_idx on public.notes(user_id);

-- ==========================================
-- 3. AUTOMATIC updated_at TRIGGER
-- ==========================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_todos_updated_at on public.todos;
create trigger set_todos_updated_at
  before update on public.todos
  for each row execute function public.handle_updated_at();

drop trigger if exists set_notes_updated_at on public.notes;
create trigger set_notes_updated_at
  before update on public.notes
  for each row execute function public.handle_updated_at();

-- ==========================================
-- 4. TABLE GRANTS & ROW LEVEL SECURITY (RLS)
-- ==========================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.todos to authenticated;
grant select, insert, update, delete on table public.notes to authenticated;

alter table public.todos enable row level security;
alter table public.notes enable row level security;

drop policy if exists "Users can view own todos" on public.todos;
create policy "Users can view own todos"
  on public.todos for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own todos" on public.todos;
create policy "Users can insert own todos"
  on public.todos for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own todos" on public.todos;
create policy "Users can update own todos"
  on public.todos for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own todos" on public.todos;
create policy "Users can delete own todos"
  on public.todos for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can view own notes" on public.notes;
create policy "Users can view own notes"
  on public.notes for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own notes" on public.notes;
create policy "Users can insert own notes"
  on public.notes for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own notes" on public.notes;
create policy "Users can update own notes"
  on public.notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own notes" on public.notes;
create policy "Users can delete own notes"
  on public.notes for delete
  using (auth.uid() = user_id);
