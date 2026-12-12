-- Müsabiqələrə qeydiyyat (komanda mexanizmi ilə) və tədbir iştirakçı siyahısı (yalnız redaktor).
drop policy members_insert on public.project_members;
create policy members_insert on public.project_members for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.projects p where p.id = project_id and p.published));

create function public.event_registrants(p_event uuid)
returns table (name text, email text, college text, role text, registered_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_editor() then raise exception 'not-allowed' using errcode = '42501'; end if;
  return query
    select r.name::text, r.email::text, p.college::text, p.role::text, r.created_at
    from public.event_registrations r left join public.profiles p on p.id = r.user_id
    where r.event_id = p_event order by r.created_at;
end $$;
revoke all on function public.event_registrants(uuid) from public, anon;
grant execute on function public.event_registrants(uuid) to authenticated;
