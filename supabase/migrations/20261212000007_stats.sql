-- İştirak statistikası: yalnız ümumi say, şəxsi məlumat yoxdur. Yalnız redaktor/admin.
create function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_editor() then raise exception 'not-allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'totals', jsonb_build_object(
      'users', (select count(*) from public.profiles),
      'registrations', (select count(*) from public.event_registrations),
      'members', (select count(*) from public.project_members),
      'pending_submissions', (select count(*) from public.project_submissions where status = 'pending'),
      'certificates', (select count(*) from public.certificates),
      'achievements', (select count(*) from public.achievements where published)),
    'users', coalesce((select jsonb_agg(jsonb_build_object('college', college, 'role', role, 'n', n))
      from (select college::text, role::text, count(*) n from public.profiles group by 1, 2 order by 1, 2) u), '[]'),
    'events', coalesce((select jsonb_agg(jsonb_build_object('title', title, 'starts_at', starts_at, 'n', n))
      from (select e.title, e.starts_at, count(r.user_id) n from public.events e left join public.event_registrations r on r.event_id = e.id
            group by e.id order by e.starts_at desc limit 15) x), '[]'),
    'projects', coalesce((select jsonb_agg(jsonb_build_object('title', title, 'kind', kind, 'az', az, 'kz', kz))
      from (select pr.title, pr.kind, count(*) filter (where p.college = 'az') az, count(*) filter (where p.college = 'kz') kz
            from public.projects pr left join public.project_members m on m.project_id = pr.id left join public.profiles p on p.id = m.user_id
            where pr.published group by pr.id order by pr.created_at desc limit 15) y), '[]')
  );
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
