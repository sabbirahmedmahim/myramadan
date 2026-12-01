-- myRamadan: Supabase database setup
-- Run the complete file in Supabase Dashboard -> SQL Editor.
-- Tables are private to the signed-in owner through Row Level Security.

create extension if not exists pgcrypto;

-- 1. User profile, linked to Supabase Auth.
create table if not exists public.profiles (
    user_id uuid primary key references auth.users (id) on delete cascade,
    full_name text not null default '',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 2. A user can have a separate cycle for each Ramadan start date/year.
create table if not exists public.ramadan_cycles (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    start_date date not null,
    hijri_year integer,
    created_at timestamptz not null default now(),
    constraint ramadan_cycles_user_start_unique unique (user_id, start_date),
    -- Composite unique key is referenced by child tables to enforce ownership.
    constraint ramadan_cycles_id_user_unique unique (id, user_id)
);

-- 3. One completion status per day in a Ramadan cycle.
create table if not exists public.ramadan_day_progress (
    cycle_id uuid not null,
    user_id uuid not null,
    day_number smallint not null check (day_number between 1 and 30),
    day_marked boolean not null default false,
    updated_at timestamptz not null default now(),
    primary key (cycle_id, day_number),
    constraint ramadan_day_progress_cycle_owner_fk
        foreign key (cycle_id, user_id)
        references public.ramadan_cycles (id, user_id)
        on delete cascade
);

-- 4. Individual checklist completion records.
-- Task definitions live in ramadan-tasks.js; only per-user completion is stored here.
create table if not exists public.ramadan_task_completions (
    cycle_id uuid not null,
    user_id uuid not null,
    day_number smallint not null check (day_number between 1 and 30),
    task_key text not null check (char_length(task_key) between 1 and 120),
    completed boolean not null default false,
    updated_at timestamptz not null default now(),
    primary key (cycle_id, day_number, task_key),
    constraint ramadan_task_completions_cycle_owner_fk
        foreign key (cycle_id, user_id)
        references public.ramadan_cycles (id, user_id)
        on delete cascade
);

create index if not exists ramadan_cycles_user_start_idx
    on public.ramadan_cycles (user_id, start_date desc);
create index if not exists ramadan_day_progress_user_idx
    on public.ramadan_day_progress (user_id, cycle_id);
create index if not exists ramadan_task_completions_user_idx
    on public.ramadan_task_completions (user_id, cycle_id, day_number);

-- Keep updated_at current on profile and progress changes.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

-- Automatically create a profile when a new Supabase Auth user is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (user_id, full_name)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', '')
    )
    on conflict (user_id) do update
        set full_name = excluded.full_name,
            updated_at = now();
    return new;
end;
$$;

-- Recreate triggers safely if this SQL is run again.
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill profiles if this schema is installed after users already exist.
insert into public.profiles (user_id, full_name)
select
    u.id,
    coalesce(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
on conflict (user_id) do nothing;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists ramadan_day_progress_set_updated_at on public.ramadan_day_progress;
create trigger ramadan_day_progress_set_updated_at
before update on public.ramadan_day_progress
for each row execute function public.set_updated_at();

drop trigger if exists ramadan_task_completions_set_updated_at on public.ramadan_task_completions;
create trigger ramadan_task_completions_set_updated_at
before update on public.ramadan_task_completions
for each row execute function public.set_updated_at();

-- RLS must be enabled on every user-related table.
alter table public.profiles enable row level security;
alter table public.ramadan_cycles enable row level security;
alter table public.ramadan_day_progress enable row level security;
alter table public.ramadan_task_completions enable row level security;

-- Remove old versions of the policies so this script can be rerun.
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "ramadan_cycles_select_own" on public.ramadan_cycles;
drop policy if exists "ramadan_cycles_insert_own" on public.ramadan_cycles;
drop policy if exists "ramadan_cycles_update_own" on public.ramadan_cycles;
drop policy if exists "ramadan_cycles_delete_own" on public.ramadan_cycles;
drop policy if exists "ramadan_day_progress_select_own" on public.ramadan_day_progress;
drop policy if exists "ramadan_day_progress_insert_own" on public.ramadan_day_progress;
drop policy if exists "ramadan_day_progress_update_own" on public.ramadan_day_progress;
drop policy if exists "ramadan_day_progress_delete_own" on public.ramadan_day_progress;
drop policy if exists "ramadan_task_completions_select_own" on public.ramadan_task_completions;
drop policy if exists "ramadan_task_completions_insert_own" on public.ramadan_task_completions;
drop policy if exists "ramadan_task_completions_update_own" on public.ramadan_task_completions;
drop policy if exists "ramadan_task_completions_delete_own" on public.ramadan_task_completions;

-- Profiles: users may read and update only their own profile.
create policy "profiles_select_own"
on public.profiles for select to authenticated
using (user_id = (select auth.uid()));

create policy "profiles_update_own"
on public.profiles for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Ramadan cycles: every operation is limited to the owner.
create policy "ramadan_cycles_select_own"
on public.ramadan_cycles for select to authenticated
using (user_id = (select auth.uid()));

create policy "ramadan_cycles_insert_own"
on public.ramadan_cycles for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "ramadan_cycles_update_own"
on public.ramadan_cycles for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "ramadan_cycles_delete_own"
on public.ramadan_cycles for delete to authenticated
using (user_id = (select auth.uid()));

-- Day completion: row owner must match the signed-in user and the parent cycle owner.
create policy "ramadan_day_progress_select_own"
on public.ramadan_day_progress for select to authenticated
using (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_day_progress.cycle_id
          and c.user_id = (select auth.uid())
    )
);

create policy "ramadan_day_progress_insert_own"
on public.ramadan_day_progress for insert to authenticated
with check (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_day_progress.cycle_id
          and c.user_id = (select auth.uid())
    )
);

create policy "ramadan_day_progress_update_own"
on public.ramadan_day_progress for update to authenticated
using (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_day_progress.cycle_id
          and c.user_id = (select auth.uid())
    )
)
with check (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_day_progress.cycle_id
          and c.user_id = (select auth.uid())
    )
);

create policy "ramadan_day_progress_delete_own"
on public.ramadan_day_progress for delete to authenticated
using (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_day_progress.cycle_id
          and c.user_id = (select auth.uid())
    )
);

-- Individual tasks: same owner and parent-cycle checks.
create policy "ramadan_task_completions_select_own"
on public.ramadan_task_completions for select to authenticated
using (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_task_completions.cycle_id
          and c.user_id = (select auth.uid())
    )
);

create policy "ramadan_task_completions_insert_own"
on public.ramadan_task_completions for insert to authenticated
with check (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_task_completions.cycle_id
          and c.user_id = (select auth.uid())
    )
);

create policy "ramadan_task_completions_update_own"
on public.ramadan_task_completions for update to authenticated
using (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_task_completions.cycle_id
          and c.user_id = (select auth.uid())
    )
)
with check (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_task_completions.cycle_id
          and c.user_id = (select auth.uid())
    )
);

create policy "ramadan_task_completions_delete_own"
on public.ramadan_task_completions for delete to authenticated
using (
    user_id = (select auth.uid())
    and exists (
        select 1 from public.ramadan_cycles c
        where c.id = ramadan_task_completions.cycle_id
          and c.user_id = (select auth.uid())
    )
);

-- Do not expose these tables to anonymous visitors or the generic PUBLIC role.
revoke all on table public.profiles from anon, public;
revoke all on table public.ramadan_cycles from anon, public;
revoke all on table public.ramadan_day_progress from anon, public;
revoke all on table public.ramadan_task_completions from anon, public;

-- Authenticated users receive only the operations protected by the RLS policies above.
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.ramadan_cycles to authenticated;
grant select, insert, update, delete on table public.ramadan_day_progress to authenticated;
grant select, insert, update, delete on table public.ramadan_task_completions to authenticated;

-- Trigger functions are not intended to be called directly by API users.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
