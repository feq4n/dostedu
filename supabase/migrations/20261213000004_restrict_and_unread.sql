-- Moderasiya: istifadəçini müvəqqəti məhdudlaşdırmaq. Oxunmamış mesaj sayı.
alter table public.profiles add column restricted_until timestamptz;
alter table public.direct_messages add column read_at timestamptz;

create function public.is_restricted(p_user uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select restricted_until > now() from public.profiles where id = p_user), false)
$$;
revoke all on function public.is_restricted(uuid) from public, anon;
grant execute on function public.is_restricted(uuid) to authenticated;

create function public.restrict_user(p_user uuid, p_days int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not-allowed' using errcode = '42501'; end if;
  update public.profiles set restricted_until = case when p_days > 0 then now() + make_interval(days => least(p_days, 365)) end where id = p_user;
  if not found then raise exception 'not-found' using errcode = 'P0001'; end if;
end $$;
revoke all on function public.restrict_user(uuid, int) from public, anon;
grant execute on function public.restrict_user(uuid, int) to authenticated;

-- Məhdudlaşdırılmış istifadəçi mesaj, dostluq istəyi, layihə təqdimi və komanda qoşulması edə bilmir.
create or replace function public.send_message(p_to uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_to = auth.uid() or public.is_restricted()
     or not exists (select 1 from public.friendships f where f.status = 'accepted' and auth.uid() in (f.requester_id, f.addressee_id) and p_to in (f.requester_id, f.addressee_id))
     or public.is_blocked_between(auth.uid(), p_to) then
    raise exception 'not-available' using errcode = 'P0001';
  end if;
  if (select count(*) from public.direct_messages where sender_id = auth.uid() and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too-fast' using errcode = 'P0001';
  end if;
  insert into public.direct_messages (sender_id, recipient_id, body) values (auth.uid(), p_to, btrim(p_body));
end $$;
create or replace function public.send_friend_request(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_user = auth.uid() or public.is_restricted() then raise exception 'invalid' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.profiles where id = p_user and show_in_directory) or public.is_blocked_between(auth.uid(), p_user) then
    raise exception 'target-not-available' using errcode = 'P0001';
  end if;
  if (select count(*) from public.friendships where requester_id = auth.uid() and status = 'pending') >= 20 then raise exception 'too-many-pending' using errcode = 'P0001'; end if;
  insert into public.friendships (requester_id, addressee_id) values (auth.uid(), p_user);
end $$;
drop policy submissions_insert on public.project_submissions;
create policy submissions_insert on public.project_submissions for insert to authenticated with check (user_id = auth.uid() and not public.is_restricted());
drop policy members_insert on public.project_members;
create policy members_insert on public.project_members for insert to authenticated
  with check (user_id = auth.uid() and not public.is_restricted() and exists (select 1 from public.projects p where p.id = project_id and p.published));

-- Şikayətdə göndərənin id-si də qaytarılır (moderator məhdudlaşdırmaq üçün).
drop function public.reported_messages();
create function public.reported_messages()
returns table (id uuid, sender_id uuid, sender_name text, body text, reason text, status text, created_at timestamptz, message_id uuid)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_editor() then raise exception 'not-allowed' using errcode = '42501'; end if;
  return query select r.id, r.sender_id, btrim(p.first_name || ' ' || p.last_name), r.body_snapshot, r.reason, r.status, r.created_at, r.message_id
    from public.message_reports r join public.profiles p on p.id = r.sender_id order by r.status, r.created_at desc limit 100;
end $$;
revoke all on function public.reported_messages() from public, anon;
grant execute on function public.reported_messages() to authenticated;

create function public.mark_messages_read(p_other uuid) returns void
language sql security definer set search_path = '' as $$
  update public.direct_messages set read_at = now() where recipient_id = auth.uid() and sender_id = p_other and read_at is null
$$;
revoke all on function public.mark_messages_read(uuid) from public, anon;
grant execute on function public.mark_messages_read(uuid) to authenticated;

drop function public.my_friendships();
create function public.my_friendships()
returns table (id uuid, other_id uuid, first_name text, last_name text, college text, role text, status text, incoming boolean, unread bigint)
language sql stable security definer set search_path = '' as $$
  select f.id, o.id, o.first_name::text, o.last_name::text, o.college::text, o.role::text, f.status, f.addressee_id = auth.uid(),
    (select count(*) from public.direct_messages m where m.sender_id = o.id and m.recipient_id = auth.uid() and m.read_at is null)
  from public.friendships f
  join public.profiles o on o.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where auth.uid() in (f.requester_id, f.addressee_id)
  order by f.created_at desc
$$;
revoke all on function public.my_friendships() from public, anon;
grant execute on function public.my_friendships() to authenticated;
