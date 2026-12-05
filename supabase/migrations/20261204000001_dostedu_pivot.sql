-- DostEdu: sosial iş / ADPK modullarının (dərs cədvəli, kollokvium, tələbə siyahısı) bazadan çıxarılması
-- və qeydiyyatın kollec + rol + maraqlar modelinə keçirilməsi.
-- Qeyd: profiles.specialty/group_name sütunları, groups və specialties cədvəlləri formalar və materiallar
-- üçün FK/funksiyalarda istifadə olunduğundan bu miqrasiyada SAXLANILIR (interfeysdə artıq işlənmir).

-- 1) Kollokvium, dərs cədvəli və tələbə siyahısı funksiyaları
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and (p.proname like '%colloquium%' or p.proname like '%timetable%'
           or p.proname like '%student\_roster%' or p.proname like 'admin\_roster\_%'
           or p.proname = 'log_registration_rejected')
  loop
    execute 'drop function if exists ' || r.sig || ' cascade';
  end loop;
end $$;

-- 2) Cədvəllər
drop table if exists public.colloquium_links cascade;
drop table if exists public.colloquium_students cascade;
drop table if exists public.colloquium_entries cascade;
drop table if exists public.colloquium_sessions cascade;
drop table if exists public.timetable_versions cascade;
drop table if exists public.schedule_entries cascade;
drop table if exists public.student_roster_attempts cascade;
drop table if exists public.student_roster cascade;

-- 3) Profil: kollec + maraqlar, yeni rollar
alter table public.profiles
  add column if not exists college   text check (college is null or college in ('az', 'kz')),
  add column if not exists interests text not null default '' check (char_length(interests) <= 300);

do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.profiles'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%role%in%'
  loop
    execute 'alter table public.profiles drop constraint ' || quote_ident(c.conname);
  end loop;
end $$;
alter table public.profiles
  add constraint profiles_role_check check (role in ('student', 'teacher', 'staff', 'editor', 'admin'));

grant update (college, interests) on public.profiles to authenticated;

-- 4) Yeni istifadəçi: rol yalnız student | teacher | staff (admin/editor metadata ilə verilə bilməz)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  fn   text  := btrim(coalesce(meta ->> 'first_name', ''));
  ln   text  := btrim(coalesce(meta ->> 'last_name', ''));
  col  text  := case when meta ->> 'college' in ('az', 'kz') then meta ->> 'college' else null end;
  rl   text  := case when meta ->> 'role' in ('student', 'teacher', 'staff') then meta ->> 'role' else 'student' end;
  intr text  := left(btrim(coalesce(meta ->> 'interests', '')), 300);
begin
  if not public.email_domain_allowed(new.email) then
    raise exception 'email-domain-not-allowed' using errcode = '42501';
  end if;

  insert into public.profiles (id, email, first_name, last_name, role, college, interests)
  values (new.id, new.email, fn, ln, rl, col, intr);
  return new;
end;
$$;
