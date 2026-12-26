-- Run in Supabase SQL Editor. Review security policies before public launch.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  year text not null check (year in ('1st Year','2nd Year','3rd Year','Final Year')),
  university text not null,
  college text not null,
  verification_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create table if not exists public.resources (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id),
  title text not null,
  year text not null,
  subject text not null,
  type text not null check (type in ('Question Paper','Assignment','Viva','Seminar PPT','Chart','Model','Practical','Notes')),
  university text not null,
  college text not null,
  description text,
  file_path text not null,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.resources enable row level security;
-- A signed-in user can read their own profile. Admin approval must be performed securely by an administrator.
create policy "read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "insert own pending profile" on public.profiles for insert to authenticated with check (auth.uid() = id and status = 'pending');
create policy "update own profile limited" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id and status = 'pending');
-- Approved students may browse and contribute.
create policy "approved students read resources" on public.resources for select to authenticated using (
  exists(select 1 from public.profiles p where p.id=auth.uid() and p.status='approved')
);
create policy "approved students upload resources" on public.resources for insert to authenticated with check (
  auth.uid()=user_id and exists(select 1 from public.profiles p where p.id=auth.uid() and p.status='approved')
);
-- Create two PRIVATE storage buckets in Supabase dashboard:
-- 1) verification-private (private; only trusted admins should access)
-- 2) resources (private; allow approved users to upload; issue short-lived signed URLs for downloads)
-- Do not expose service_role keys in browser code. Do not make college ID bucket public.
