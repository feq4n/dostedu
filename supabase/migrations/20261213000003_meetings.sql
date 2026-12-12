-- Canlı görüşlər: onlayn görüşün vaxtı hamıya, qoşulma linki yalnız daxil olmuş istifadəçilərə göstərilir.
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 150),
  description text not null default '' check (char_length(description) <= 2000),
  starts_at timestamptz not null,
  ends_at timestamptz check (ends_at is null or ends_at > starts_at),
  url text not null check (url ~ '^https://[^[:space:]]+$' and char_length(url) <= 500),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.meetings enable row level security;
revoke all on public.meetings from anon, authenticated;
grant select, insert, update, delete on public.meetings to authenticated;
create policy meetings_editor on public.meetings for all to authenticated using (public.is_editor()) with check (public.is_editor());

create function public.list_meetings()
returns table (id uuid, title text, description text, starts_at timestamptz, ends_at timestamptz, url text)
language sql stable security definer set search_path = '' as $$
  select m.id, m.title, m.description, m.starts_at, m.ends_at, case when auth.uid() is not null then m.url end
  from public.meetings m
  where m.published and coalesce(m.ends_at, m.starts_at + interval '2 hours') > now() - interval '1 day'
  order by m.starts_at
$$;
revoke all on function public.list_meetings() from public;
grant execute on function public.list_meetings() to anon, authenticated;
