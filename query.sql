create table public.profiles (
  id uuid not null,
  email text null,
  full_name text null,
  role text null default 'staff'::text,
  constraint profiles_pkey primary key (id),
  constraint profiles_id_fkey foreign KEY (id) references auth.users (id)
) TABLESPACE pg_default;

CREATE TYPE student_status AS ENUM ('Pending', 'Released', 'Archived');

CREATE TABLE public.student_records (
  id uuid NOT NULL DEFAULT gen_random_uuid (),
  created_at timestamp WITH time zone NULL DEFAULT now(),
  full_name text NULL,
  sy_graduated text NULL,
  last_updated_by uuid NULL,
  form_137_url text NULL,
  uploaded_at timestamp WITH time zone NULL,
  status text DEFAULT NULL,
  CONSTRAINT student_records_pkey PRIMARY KEY (id),
  CONSTRAINT student_records_full_name_key UNIQUE (full_name),
  CONSTRAINT student_records_last_updated_by_fkey FOREIGN KEY (last_updated_by) REFERENCES auth.users (id)
) TABLESPACE pg_default;

create table public.released_logs (
  id uuid not null default gen_random_uuid (),
  student_id uuid null,
  student_name text null,
  released_at timestamp with time zone null default now(),
  action_type text null,
  constraint released_logs_pkey primary key (id),
  constraint released_logs_student_id_fkey foreign KEY (student_id) references student_records (id) on delete CASCADE
) TABLESPACE pg_default;

CREATE TABLE archived_student_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT,
  sy_graduated TEXT,
  status TEXT DEFAULT 'Archived',
  archived_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  original_id UUID 
);

-- "dev": "next dev",


1. Requests & Issuance (Borrowing)
In a school, items aren't just "in stock"—they are borrowed by teachers or students (laptops, projectors, lab kits).

Purpose: Track who has what item and when it’s due back.
Key Features: Borrower name, department (Science, Math, etc.), expected return date, and "Issued" status.
2. Maintenance & Repairs
School equipment (printers, AC units, lab microscopes) needs regular servicing.

Purpose: Move items from "Available" to "Maintenance" and log what was fixed.
Key Features: Repair logs, cost of repair, and "Next Service Date" reminders.
3. Suppliers & Procurement
Keep track of where the school buys its desks, chalk, or computers.

Purpose: Manage contact details for vendors and warranty information.
Key Features: Supplier name, contact person, and history of purchases.
4. Disposal / Write-off Log
School assets eventually break or become obsolete (e.g., old CRT monitors).

Purpose: Audit trail for items that are no longer in the building.
Key Features: Reason for disposal (Broken, Stolen, Sold, Donated) and approval date.

in inventory i recently added this feature now im going to create the  Requests & Issuance (Borrowing) can you suggest what flow and ui