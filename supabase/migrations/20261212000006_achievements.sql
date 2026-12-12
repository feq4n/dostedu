-- Nailiyyətlər: müsabiqə nəticələri və qaliblər. Qalibin adı yalnız öz razılığı ilə ictimai göstərilir.
alter table public.profiles add column achievements_public boolean not null default false;
grant update (achievements_public) on public.profiles to authenticated;

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 150),
  description text not null default '' check (char_length(description) <= 2000),
  college text check (college in ('az', 'kz')),
  achieved_on date not null default current_date,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.achievement_winners (
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  place text not null default '' check (char_length(place) <= 40),
  primary key (achievement_id, user_id)
);
alter table public.achievements enable row level security;
alter table public.achievement_winners enable row level security;
revoke all on public.achievements, public.achievement_winners from anon, authenticated;
grant select, insert, update, delete on public.achievements to authenticated;
grant select, delete on public.achievement_winners to authenticated;
create policy achievements_editor on public.achievements for all to authenticated using (public.is_editor()) with check (public.is_editor());
create policy winners_select on public.achievement_winners for select to authenticated using (public.is_editor() or user_id = auth.uid());
create policy winners_delete on public.achievement_winners for delete to authenticated using (public.is_editor());

create function public.add_achievement_winner(p_achievement uuid, p_email text, p_place text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_editor() then raise exception 'not-allowed' using errcode = '42501'; end if;
  insert into public.achievement_winners (achievement_id, user_id, place)
  select p_achievement, p.id, left(btrim(coalesce(p_place, '')), 40) from public.profiles p where lower(p.email) = lower(btrim(p_email))
  on conflict (achievement_id, user_id) do update set place = excluded.place;
  if not found then raise exception 'user-not-found'; end if;
end $$;

create function public.public_achievements()
returns table (id uuid, title text, description text, college text, achieved_on date, winners jsonb, hidden_count bigint)
language sql stable security definer set search_path = '' as $$
  select a.id, a.title, a.description, a.college, a.achieved_on,
    coalesce(jsonb_agg(jsonb_build_object('name', btrim(p.first_name || ' ' || p.last_name), 'place', w.place)) filter (where p.achievements_public), '[]'::jsonb),
    count(w.user_id) filter (where not coalesce(p.achievements_public, false))
  from public.achievements a
  left join public.achievement_winners w on w.achievement_id = a.id
  left join public.profiles p on p.id = w.user_id
  where a.published
  group by a.id
  order by a.achieved_on desc, a.created_at desc
$$;
revoke all on function public.add_achievement_winner(uuid, text, text) from public, anon;
grant execute on function public.add_achievement_winner(uuid, text, text) to authenticated;
grant execute on function public.public_achievements() to anon, authenticated;
