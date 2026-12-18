-- OrderKing Time Tracker — database schema
-- Run once in the Supabase SQL Editor (Dashboard → SQL → New query).
-- Service role (backend / seed) bypasses RLS; clients should not query tables directly.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('employee', 'admin');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.shift_status as enum ('planned', 'cancelled');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.time_entry_status as enum ('pending', 'approved', 'corrected');
exception
  when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  role public.user_role not null default 'employee',
  weekly_target_hours numeric(5, 2) not null default 40,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'App profile linked 1:1 with auth.users; holds role and weekly hour target.';

-- ---------------------------------------------------------------------------
-- Shifts (planned schedule)
-- ---------------------------------------------------------------------------
create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  planned_start timestamptz not null,
  planned_end timestamptz not null,
  location text not null default 'Main branch',
  status public.shift_status not null default 'planned',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shifts_end_after_start check (planned_end > planned_start)
);

create index if not exists shifts_user_id_idx on public.shifts (user_id);
create index if not exists shifts_planned_start_idx on public.shifts (planned_start);

-- ---------------------------------------------------------------------------
-- Time entries (actual clock)
-- ---------------------------------------------------------------------------
create table if not exists public.time_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  shift_id uuid references public.shifts (id) on delete set null,
  clock_in timestamptz not null,
  clock_out timestamptz,
  status public.time_entry_status not null default 'pending',
  corrected_by uuid references public.profiles (id) on delete set null,
  correction_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint time_entries_out_after_in check (
    clock_out is null or clock_out > clock_in
  ),
  constraint time_entries_correction_note_required check (
    status <> 'corrected'
    or (correction_note is not null and length(trim(correction_note)) > 0)
  )
);

create index if not exists time_entries_user_id_idx on public.time_entries (user_id);
create index if not exists time_entries_clock_in_idx on public.time_entries (clock_in);
create index if not exists time_entries_status_idx on public.time_entries (status);

-- ---------------------------------------------------------------------------
-- Breaks
-- ---------------------------------------------------------------------------
create table if not exists public.breaks (
  id uuid primary key default gen_random_uuid(),
  time_entry_id uuid not null references public.time_entries (id) on delete cascade,
  start_at timestamptz not null,
  end_at timestamptz,
  created_at timestamptz not null default now(),
  constraint breaks_end_after_start check (
    end_at is null or end_at > start_at
  )
);

create index if not exists breaks_time_entry_id_idx on public.breaks (time_entry_id);

-- ---------------------------------------------------------------------------
-- Break rules (MVP: one default rule — 30 min after 6 h work)
-- ---------------------------------------------------------------------------
create table if not exists public.break_rules (
  id uuid primary key default gen_random_uuid(),
  min_work_minutes integer not null,
  required_break_minutes integer not null,
  created_at timestamptz not null default now(),
  constraint break_rules_positive check (
    min_work_minutes > 0 and required_break_minutes > 0
  )
);

-- Idempotent default rule for a fresh project
insert into public.break_rules (min_work_minutes, required_break_minutes)
select 360, 30
where not exists (
  select 1 from public.break_rules where min_work_minutes = 360 and required_break_minutes = 30
);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists shifts_set_updated_at on public.shifts;
create trigger shifts_set_updated_at
  before update on public.shifts
  for each row execute function public.set_updated_at();

drop trigger if exists time_entries_set_updated_at on public.time_entries;
create trigger time_entries_set_updated_at
  before update on public.time_entries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS — fail closed for anon/authenticated direct access
-- Service role (used by Fastify + seed) bypasses RLS.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.shifts enable row level security;
alter table public.time_entries enable row level security;
alter table public.breaks enable row level security;
alter table public.break_rules enable row level security;

-- Drop then recreate so re-running this file stays safe
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists shifts_select_own on public.shifts;
create policy shifts_select_own
  on public.shifts
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists time_entries_select_own on public.time_entries;
create policy time_entries_select_own
  on public.time_entries
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists breaks_select_own on public.breaks;
create policy breaks_select_own
  on public.breaks
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.time_entries te
      where te.id = breaks.time_entry_id
        and te.user_id = auth.uid()
    )
  );

drop policy if exists break_rules_select_authenticated on public.break_rules;
create policy break_rules_select_authenticated
  on public.break_rules
  for select
  to authenticated
  using (true);

-- No insert/update/delete policies for authenticated/anon:
-- writes go through the Fastify API with the service role key.
