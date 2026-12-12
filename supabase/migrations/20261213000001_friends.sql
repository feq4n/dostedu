-- Dost tapmaq: istək göndərmək, qəbul və ya rədd etmək. Yalnız razılıq verənlərə (kataloqda olanlara) istək göndərilir.
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester_id <> addressee_id)
);
create unique index friendships_pair on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;
grant select, delete on public.friendships to authenticated;
create policy friendships_select on public.friendships for select to authenticated using (auth.uid() in (requester_id, addressee_id));
create policy friendships_delete on public.friendships for delete to authenticated using (auth.uid() in (requester_id, addressee_id));

create function public.send_friend_request(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_user = auth.uid() then raise exception 'invalid' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.profiles where id = p_user and show_in_directory) then raise exception 'target-not-available' using errcode = 'P0001'; end if;
  if (select count(*) from public.friendships where requester_id = auth.uid() and status = 'pending') >= 20 then raise exception 'too-many-pending' using errcode = 'P0001'; end if;
  insert into public.friendships (requester_id, addressee_id) values (auth.uid(), p_user);
end $$;

create function public.respond_friend_request(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_accept then
    update public.friendships set status = 'accepted' where id = p_id and addressee_id = auth.uid() and status = 'pending';
  else
    delete from public.friendships where id = p_id and addressee_id = auth.uid() and status = 'pending';
  end if;
  if not found then raise exception 'not-found' using errcode = 'P0001'; end if;
end $$;

create function public.my_friendships()
returns table (id uuid, other_id uuid, first_name text, last_name text, college text, role text, status text, incoming boolean)
language sql stable security definer set search_path = '' as $$
  select f.id, o.id, o.first_name::text, o.last_name::text, o.college::text, o.role::text, f.status, f.addressee_id = auth.uid()
  from public.friendships f
  join public.profiles o on o.id = case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  where auth.uid() in (f.requester_id, f.addressee_id)
  order by f.created_at desc
$$;
revoke all on function public.send_friend_request(uuid), public.respond_friend_request(uuid, boolean), public.my_friendships() from public, anon;
grant execute on function public.send_friend_request(uuid), public.respond_friend_request(uuid, boolean), public.my_friendships() to authenticated;
