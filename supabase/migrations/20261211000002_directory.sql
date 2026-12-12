-- İştirakçı kataloqu: yalnız razılıq verənlər, e-poçtsuz, yalnız daxil olanlara.
alter table public.profiles add column show_in_directory boolean not null default false;

create or replace function public.directory_list()
returns table (id uuid, first_name text, last_name text, college text, role text, interests text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.first_name::text, p.last_name::text, p.college::text, p.role::text, p.interests::text
  from public.profiles p
  where p.show_in_directory and auth.uid() is not null
  order by p.first_name, p.last_name
$$;
revoke all on function public.directory_list() from public, anon;
grant execute on function public.directory_list() to authenticated;
grant update (show_in_directory) on public.profiles to authenticated;
