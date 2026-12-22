-- Least-privilege cleanup: public read policies remain unchanged.
-- Current RLS policies for writes on these tables target authenticated only.
-- This removes redundant table-level write grants from anonymous API clients.
-- Review live policy/grant state before applying; this file is NOT auto-applied.

revoke insert, update, delete on table public.culture_posts from anon;
revoke insert, update, delete on table public.projects from anon;
