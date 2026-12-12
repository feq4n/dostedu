-- Dostlar arasında mesajlaşma, bloklama, şikayət və moderasiya.
create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create table public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index direct_messages_pair on public.direct_messages (least(sender_id, recipient_id), greatest(sender_id, recipient_id), created_at);
create table public.message_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  message_id uuid references public.direct_messages(id) on delete set null,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body_snapshot text not null,
  reason text not null default '' check (char_length(reason) <= 500),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);
alter table public.blocks enable row level security;
alter table public.direct_messages enable row level security;
alter table public.message_reports enable row level security;
revoke all on public.blocks, public.direct_messages, public.message_reports from anon, authenticated;
grant select, delete on public.blocks to authenticated;
grant select on public.direct_messages to authenticated;
create policy blocks_select on public.blocks for select to authenticated using (blocker_id = auth.uid());
create policy blocks_delete on public.blocks for delete to authenticated using (blocker_id = auth.uid());
create policy dm_select on public.direct_messages for select to authenticated using (auth.uid() in (sender_id, recipient_id));

create function public.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a))
$$;
revoke all on function public.is_blocked_between(uuid, uuid) from public, anon, authenticated;

-- Bloklanmış şəxsə (və ya sizi bloklayana) dostluq istəyi getmir.
create or replace function public.send_friend_request(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_user = auth.uid() then raise exception 'invalid' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.profiles where id = p_user and show_in_directory) or public.is_blocked_between(auth.uid(), p_user) then
    raise exception 'target-not-available' using errcode = 'P0001';
  end if;
  if (select count(*) from public.friendships where requester_id = auth.uid() and status = 'pending') >= 20 then raise exception 'too-many-pending' using errcode = 'P0001'; end if;
  insert into public.friendships (requester_id, addressee_id) values (auth.uid(), p_user);
end $$;

create function public.send_message(p_to uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_to = auth.uid()
     or not exists (select 1 from public.friendships f where f.status = 'accepted' and auth.uid() in (f.requester_id, f.addressee_id) and p_to in (f.requester_id, f.addressee_id))
     or public.is_blocked_between(auth.uid(), p_to) then
    raise exception 'not-available' using errcode = 'P0001';
  end if;
  if (select count(*) from public.direct_messages where sender_id = auth.uid() and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too-fast' using errcode = 'P0001';
  end if;
  insert into public.direct_messages (sender_id, recipient_id, body) values (auth.uid(), p_to, btrim(p_body));
end $$;

create function public.block_user(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_user = auth.uid() then raise exception 'invalid' using errcode = 'P0001'; end if;
  insert into public.blocks (blocker_id, blocked_id) values (auth.uid(), p_user) on conflict do nothing;
  delete from public.friendships where auth.uid() in (requester_id, addressee_id) and p_user in (requester_id, addressee_id);
end $$;

create function public.my_blocks() returns table (blocked_id uuid, first_name text, last_name text)
language sql stable security definer set search_path = '' as $$
  select b.blocked_id, p.first_name::text, p.last_name::text from public.blocks b join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = auth.uid() order by b.created_at desc
$$;

create function public.report_message(p_message uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.direct_messages;
begin
  select * into m from public.direct_messages where id = p_message and recipient_id = auth.uid();
  if not found then raise exception 'not-available' using errcode = 'P0001'; end if;
  insert into public.message_reports (reporter_id, message_id, sender_id, body_snapshot, reason)
  values (auth.uid(), m.id, m.sender_id, m.body, left(coalesce(p_reason, ''), 500));
end $$;

create function public.reported_messages()
returns table (id uuid, sender_name text, body text, reason text, status text, created_at timestamptz, message_id uuid)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_editor() then raise exception 'not-allowed' using errcode = '42501'; end if;
  return query select r.id, btrim(p.first_name || ' ' || p.last_name), r.body_snapshot, r.reason, r.status, r.created_at, r.message_id
    from public.message_reports r join public.profiles p on p.id = r.sender_id order by r.status, r.created_at desc limit 100;
end $$;

create function public.resolve_report(p_id uuid, p_delete_message boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.message_reports;
begin
  if not public.is_editor() then raise exception 'not-allowed' using errcode = '42501'; end if;
  select * into r from public.message_reports where id = p_id;
  if not found then raise exception 'not-found' using errcode = 'P0001'; end if;
  if p_delete_message and r.message_id is not null then delete from public.direct_messages where id = r.message_id; end if;
  update public.message_reports set status = 'resolved' where id = p_id;
end $$;

revoke all on function public.send_message(uuid, text), public.block_user(uuid), public.my_blocks(), public.report_message(uuid, text), public.reported_messages(), public.resolve_report(uuid, boolean) from public, anon;
grant execute on function public.send_message(uuid, text), public.block_user(uuid), public.my_blocks(), public.report_message(uuid, text), public.reported_messages(), public.resolve_report(uuid, boolean) to authenticated;
