-- Add tool fields that may be missing from databases created with older schemas.
alter table public.tools
  add column if not exists github_url text;

alter table public.tools
  add column if not exists is_premium boolean not null default false;

alter table public.tools
  add column if not exists category text;

alter table public.tools
  drop constraint if exists tools_github_url_check;
alter table public.tools
  add constraint tools_github_url_check
  check (github_url is null or github_url ~* '^https?://');

notify pgrst, 'reload schema';
