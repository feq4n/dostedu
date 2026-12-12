-- Rəqəmsal sertifikatlar: yalnız admin verir/ləğv edir, sahibi görür, kodla hamı yoxlaya bilir.
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipient_name text not null,
  title text not null check (char_length(btrim(title)) between 3 and 150),
  issued_at timestamptz not null default now()
);
alter table public.certificates enable row level security;
revoke all on public.certificates from anon, authenticated;
grant select, delete on public.certificates to authenticated;
create policy certificates_select on public.certificates for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy certificates_delete on public.certificates for delete to authenticated using (public.is_admin());

create function public.issue_certificate(p_email text, p_title text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not-allowed' using errcode = '42501'; end if;
  insert into public.certificates (user_id, recipient_name, title)
  select p.id, btrim(p.first_name || ' ' || p.last_name), btrim(p_title)
  from public.profiles p where lower(p.email) = lower(btrim(p_email));
  if not found then raise exception 'user-not-found'; end if;
end $$;
create function public.verify_certificate(p_code text)
returns table (recipient_name text, title text, issued_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.recipient_name, c.title, c.issued_at from public.certificates c where c.code = btrim(p_code)
$$;
revoke all on function public.issue_certificate(text, text) from public, anon;
grant execute on function public.issue_certificate(text, text) to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
