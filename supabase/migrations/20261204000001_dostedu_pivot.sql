-- DostEdu: qeydiyyat kollec + rol + maraqlar modeli.
drop table if exists public._legacy_profile_columns_backup;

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
