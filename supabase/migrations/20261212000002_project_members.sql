-- Birgə layihə komandaları: daxil olmuş istifadəçi dərc olunmuş layihəyə qoşulur/çıxır.
create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);
alter table public.project_members enable row level security;
revoke all on public.project_members from anon, authenticated;
grant select, delete on public.project_members to authenticated;
grant insert (project_id) on public.project_members to authenticated;
create policy members_select on public.project_members for select to authenticated using (user_id = auth.uid() or public.is_editor());
create policy members_insert on public.project_members for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.projects p where p.id = project_id and p.published and p.kind = 'project'));
create policy members_delete on public.project_members for delete to authenticated using (user_id = auth.uid() or public.is_editor());

create function public.project_team(p_project uuid)
returns table (first_name text, last_name text, college text, role text)
language sql stable security definer set search_path = '' as $$
  select p.first_name::text, p.last_name::text, p.college::text, p.role::text
  from public.project_members m
  join public.profiles p on p.id = m.user_id
  join public.projects pr on pr.id = m.project_id and pr.published
  where m.project_id = p_project and auth.uid() is not null
  order by m.created_at
$$;
create function public.project_member_counts()
returns table (project_id uuid, college text, n bigint)
language sql stable security definer set search_path = '' as $$
  select m.project_id, p.college::text, count(*)
  from public.project_members m
  join public.profiles p on p.id = m.user_id
  join public.projects pr on pr.id = m.project_id and pr.published
  group by m.project_id, p.college
$$;
revoke all on function public.project_team(uuid) from public, anon;
grant execute on function public.project_team(uuid) to authenticated;
grant execute on function public.project_member_counts() to anon, authenticated;
