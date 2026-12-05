-- Migration: Add a Premium status to ToolNest entries
-- Run in Supabase SQL Editor after 002_add_github_url.sql.

alter table public.tools
  add column if not exists is_premium boolean not null default false;

notify pgrst, 'reload schema';
