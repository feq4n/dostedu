-- Mədəniyyət və dostluq: milli dəyərlər, adət-ənənələr, tələbə həyatı (admin/redaktor yazır).
create table public.culture_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 150),
  body text not null check (char_length(btrim(body)) between 3 and 8000),
  category text not null default 'values' check (category in ('values', 'traditions', 'student_life')),
  college text check (college in ('az', 'kz')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.culture_posts enable row level security;
grant select on public.culture_posts to anon, authenticated;
grant insert, update, delete on public.culture_posts to authenticated;
create policy culture_read on public.culture_posts for select using (published or public.is_editor());
create policy culture_write on public.culture_posts for all to authenticated using (public.is_editor()) with check (public.is_editor());
