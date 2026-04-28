create table public.profiles (
  id uuid not null,
  email text null,
  full_name text null,
  role text null default 'staff'::text,
  constraint profiles_pkey primary key (id),
  constraint profiles_id_fkey foreign KEY (id) references auth.users (id)
) TABLESPACE pg_default;

create table public.student_records (
  id uuid not null default gen_random_uuid (),
  created_at timestamp with time zone null default now(),
  full_name text null,
  sy_graduated text null,
  last_updated_by uuid null,
  form_137_url text null,
  uploaded_at timestamp with time zone null,
  constraint student_records_pkey primary key (id),
  constraint student_records_full_name_key unique (full_name),
  constraint student_records_last_updated_by_fkey foreign KEY (last_updated_by) references auth.users (id)
) TABLESPACE pg_default;
