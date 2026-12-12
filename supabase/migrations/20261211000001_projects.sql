-- Layihələr və müsabiqələr
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 150),
  kind text not null default 'project' check (kind in ('project', 'competition')),
  description text not null check (char_length(btrim(description)) between 3 and 4000),
  deadline text not null default '' check (char_length(deadline) <= 60),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.projects enable row level security;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
create policy projects_read on public.projects for select using (published or public.is_editor());
create policy projects_write on public.projects for all to authenticated using (public.is_editor()) with check (public.is_editor());
