-- ============================================================================
-- 1. PROFILES (1:1 with auth.users) + AUTO-CREATE TRIGGER
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'staff' check (role in ('staff', 'registrar', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'staff'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill any existing auth.users rows that do not have a profile yet
insert into public.profiles (id, email, full_name, role)
select
  id,
  coalesce(email, ''),
  coalesce(raw_user_meta_data->>'full_name', ''),
  'staff'
from auth.users
on conflict (id) do nothing;

-- ============================================================================
-- 2. ROLE CHECK HELPERS (SECURITY DEFINER to avoid RLS recursion)
-- ============================================================================
create or replace function public.is_records_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'registrar')
  );
$$;

create or replace function public.is_authenticated_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('staff', 'admin', 'registrar')
  );
$$;

-- ============================================================================
-- 3. STUDENT RECORDS (Form 137)
-- ============================================================================
create table if not exists public.student_records (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  sy_graduated text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Verified', 'Released', 'Archived')),
  form_137_url text,
  uploaded_at timestamptz,
  last_updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_records_status on public.student_records (status);
create index if not exists idx_student_records_sy on public.student_records (sy_graduated);
create index if not exists idx_student_records_updated_at on public.student_records (updated_at desc);

-- ============================================================================
-- 4. ARCHIVED STUDENT RECORDS (Snapshot + FK audit)
-- ============================================================================
create table if not exists public.archived_student_records (
  id uuid primary key default gen_random_uuid(),
  original_record_id uuid unique references public.student_records (id) on delete set null,
  full_name text not null,
  sy_graduated text not null,
  form_137_url text,
  uploaded_at timestamptz,
  archived_by uuid references public.profiles (id) on delete set null,
  archived_at timestamptz not null default now()
);

create index if not exists idx_archived_records_archived_at on public.archived_student_records (archived_at desc);

-- ============================================================================
-- 5. RELEASED LOGS (Immutable-style audit trail)
-- ============================================================================
create table if not exists public.released_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.student_records (id) on delete set null,
  student_name text not null,
  action_type text not null check (action_type in ('Released', 'Re-released', 'Archived', 'Restored')),
  released_by uuid references public.profiles (id) on delete set null,
  released_at timestamptz not null default now()
);

create index if not exists idx_released_logs_student_id on public.released_logs (student_id);
create index if not exists idx_released_logs_released_at on public.released_logs (released_at desc);

-- ============================================================================
-- 6. SHARED updated_at TRIGGER
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_student_records_updated_at on public.student_records;
create trigger trg_student_records_updated_at
  before update on public.student_records
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 7. ROW-LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.student_records enable row level security;
alter table public.archived_student_records enable row level security;
alter table public.released_logs enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_records_admin());

drop policy if exists "profiles_update_own_safe" on public.profiles;
create policy "profiles_update_own_safe"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

drop policy if exists "profiles_admin_manage" on public.profiles;
create policy "profiles_admin_manage"
  on public.profiles for all
  to authenticated
  using (public.is_records_admin())
  with check (public.is_records_admin());

-- STUDENT_RECORDS
drop policy if exists "student_records_select_staff" on public.student_records;
create policy "student_records_select_staff"
  on public.student_records for select
  to authenticated
  using (public.is_authenticated_staff());

drop policy if exists "student_records_insert_staff" on public.student_records;
create policy "student_records_insert_staff"
  on public.student_records for insert
  to authenticated
  with check (public.is_authenticated_staff());

drop policy if exists "student_records_update_staff" on public.student_records;
create policy "student_records_update_staff"
  on public.student_records for update
  to authenticated
  using (public.is_authenticated_staff())
  with check (public.is_authenticated_staff());

drop policy if exists "student_records_delete_admin" on public.student_records;
create policy "student_records_delete_admin"
  on public.student_records for delete
  to authenticated
  using (public.is_records_admin());

-- ARCHIVED_STUDENT_RECORDS
drop policy if exists "archived_records_select_staff" on public.archived_student_records;
create policy "archived_records_select_staff"
  on public.archived_student_records for select
  to authenticated
  using (public.is_authenticated_staff());

drop policy if exists "archived_records_insert_staff" on public.archived_student_records;
create policy "archived_records_insert_staff"
  on public.archived_student_records for insert
  to authenticated
  with check (public.is_authenticated_staff());

drop policy if exists "archived_records_delete_admin" on public.archived_student_records;
create policy "archived_records_delete_admin"
  on public.archived_student_records for delete
  to authenticated
  using (public.is_records_admin());

-- RELEASED_LOGS
drop policy if exists "released_logs_select_staff" on public.released_logs;
create policy "released_logs_select_staff"
  on public.released_logs for select
  to authenticated
  using (public.is_authenticated_staff());

drop policy if exists "released_logs_insert_staff" on public.released_logs;
create policy "released_logs_insert_staff"
  on public.released_logs for insert
  to authenticated
  with check (public.is_authenticated_staff());
