-- Layihə təqdimi: iştirakçı göndərir, redaktor təsdiqləyir; nəticə layihədə dərc olunur.
alter table public.projects add column result text not null default '' check (char_length(result) <= 2000);

create table public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 3 and 150),
  description text not null check (char_length(btrim(description)) between 3 and 4000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note text not null default '' check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
alter table public.project_submissions enable row level security;
revoke all on public.project_submissions from anon, authenticated;
grant select, delete on public.project_submissions to authenticated;
grant insert (title, description) on public.project_submissions to authenticated;
create policy submissions_select on public.project_submissions for select to authenticated using (user_id = auth.uid() or public.is_editor());
create policy submissions_insert on public.project_submissions for insert to authenticated with check (user_id = auth.uid());
create policy submissions_delete on public.project_submissions for delete to authenticated using (user_id = auth.uid() and status = 'pending');

create function public.submissions_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.project_submissions where user_id = new.user_id and status = 'pending') >= 5 then
    raise exception 'too-many-pending' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger submissions_limit before insert on public.project_submissions for each row execute function public.submissions_limit();

create function public.review_project_submission(p_id uuid, p_approve boolean, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.project_submissions;
begin
  if not public.is_editor() then raise exception 'not-allowed' using errcode = '42501'; end if;
  select * into s from public.project_submissions where id = p_id and status = 'pending' for update;
  if not found then raise exception 'not-found'; end if;
  if p_approve then
    insert into public.projects (title, kind, description, published) values (s.title, 'project', s.description, true);
  end if;
  update public.project_submissions set status = case when p_approve then 'approved' else 'rejected' end, note = left(coalesce(p_note, ''), 1000) where id = p_id;
end $$;
revoke all on function public.review_project_submission(uuid, boolean, text) from public, anon;
grant execute on function public.review_project_submission(uuid, boolean, text) to authenticated;
