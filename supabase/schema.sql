-- ToolNest Supabase Schema & Access Policies
-- Run this script in your Supabase project's SQL Editor.

-- 1. Ensure UUID helper is available
create extension if not exists pgcrypto;

-- 2. Create the tools table
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null default 'tool' check (entry_type in ('tool', 'mcp')),
  name text not null check (char_length(trim(name)) between 1 and 100),
  logo_url text check (logo_url is null or logo_url ~* '^https?://'),
  short_description text not null check (char_length(trim(short_description)) between 1 and 300),
  website_url text check (website_url is null or website_url ~* '^https?://'),
  github_url text check (github_url is null or github_url ~* '^https?://'),
  category text,
  available_in text[] not null default '{}',
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tools
  add column if not exists github_url text;

alter table public.tools
  add column if not exists entry_type text not null default 'tool';

alter table public.tools
  add column if not exists category text;

alter table public.tools
  add column if not exists available_in text[] not null default '{}';

alter table public.tools
  add column if not exists is_premium boolean not null default false;

alter table public.tools
  alter column website_url drop not null;

alter table public.tools
  drop constraint if exists tools_github_url_check;
alter table public.tools
  add constraint tools_github_url_check
  check (github_url is null or github_url ~* '^https?://');

alter table public.tools
  drop constraint if exists tools_entry_type_check;
alter table public.tools
  add constraint tools_entry_type_check
  check (entry_type in ('tool', 'mcp'));

alter table public.tools
  drop constraint if exists tools_website_url_check;
alter table public.tools
  add constraint tools_website_url_check
  check (
    (entry_type = 'mcp' and website_url is null and github_url is null)
    or (
      entry_type = 'tool'
      and (
        (website_url is not null and website_url ~* '^https?://')
        or (github_url is not null and github_url ~* '^https?://')
      )
    )
  );

create index if not exists tools_created_at_idx
  on public.tools (created_at desc);

-- 3. Automatically maintain updated_at on updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tools_set_updated_at on public.tools;
create trigger tools_set_updated_at
  before update on public.tools
  for each row
  execute function public.set_updated_at();

-- 4. Enable Row Level Security (RLS) and configure basic access policies
-- Note: These policies allow public (anon) read and write access for a personal
-- or single-workspace ToolNest catalog without login. If you add user accounts
-- later, restrict insert/update/delete policies to authenticated users.
alter table public.tools enable row level security;

drop policy if exists "Public read access for tools" on public.tools;
create policy "Public read access for tools"
  on public.tools
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public insert access for tools" on public.tools;
create policy "Public insert access for tools"
  on public.tools
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Public update access for tools" on public.tools;
create policy "Public update access for tools"
  on public.tools
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Public delete access for tools" on public.tools;
create policy "Public delete access for tools"
  on public.tools
  for delete
  to anon, authenticated
  using (true);

-- 5. Storage bucket for uploaded tool logos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tool-logos',
  'tool-logos',
  true,
  2097152, -- 2 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read access for tool logos" on storage.objects;
create policy "Public read access for tool logos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'tool-logos');

drop policy if exists "Public upload access for tool logos" on storage.objects;
create policy "Public upload access for tool logos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'tool-logos');

drop policy if exists "Public update access for tool logos" on storage.objects;
create policy "Public update access for tool logos"
  on storage.objects
  for update
  to anon, authenticated
  using (bucket_id = 'tool-logos')
  with check (bucket_id = 'tool-logos');

drop policy if exists "Public delete access for tool logos" on storage.objects;
create policy "Public delete access for tool logos"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'tool-logos');

-- 6. Refresh PostgREST schema cache so the API recognizes the new table immediately
notify pgrst, 'reload schema';
