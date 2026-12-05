-- Migration: Allow saving GitHub repository links on ToolNest entries
-- Run in Supabase SQL Editor if upgrading from the initial schema.

alter table public.tools
  add column if not exists github_url text;

alter table public.tools
  drop constraint if exists tools_github_url_check;
alter table public.tools
  add constraint tools_github_url_check
  check (github_url is null or github_url ~* '^https?://');

notify pgrst, 'reload schema';
