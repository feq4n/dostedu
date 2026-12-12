-- DostEdu üçün minimal RLS testi. Uğursuzluqda skript xəta ilə dayanır.
begin;
do $$ begin
  assert not exists (select 1 from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity), 'RLS-siz cədvəl var';
end $$;
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-000000000001','a@adpk.edu.az','{"first_name":"A","last_name":"A","role":"admin","college":"az"}'),
 ('00000000-0000-0000-0000-000000000002','b@adpk.edu.az','{"first_name":"B","last_name":"B","role":"student","college":"az"}');
do $$ begin
  assert (select role::text from public.profiles where id='00000000-0000-0000-0000-000000000001')='student', 'qeydiyyatda admin rolu alındı';
end $$;
insert into public.projects (title, description) values ('Qaralama','Qaralama');
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$ declare n int; begin
  assert (select count(*) from public.profiles)=1, 'başqasının profili görünür';
  begin
    update public.profiles set role='admin' where id=auth.uid();
  exception when others then null;
  end;
  assert (select role::text from public.profiles where id=auth.uid())='student', 'istifadəçi öz rolunu yüksəltdi';
  begin
    update public.profiles set is_super_admin=true where id=auth.uid();
  exception when others then null;
  end;
  assert not (select is_super_admin from public.profiles where id=auth.uid()), 'super admin alındı';
  update public.profiles set first_name='X' where id='00000000-0000-0000-0000-000000000002';
  get diagnostics n = row_count;
  assert n=0, 'başqasının profili dəyişdirildi';
  assert (select count(*) from public.projects)=0, 'qaralama layihə görünür';
  begin
    insert into public.projects (title, description) values ('Spam','Spam');
    raise exception 'student-insert';
  exception when insufficient_privilege then null;
  end;
  assert (select count(*) from public.directory_list())=0, 'razılıqsız profil kataloqda';
  update public.profiles set show_in_directory=true where id=auth.uid();
  assert (select count(*) from public.directory_list())=1, 'razılıq işləmir';
  assert not has_function_privilege('anon','public.directory_list()','execute'), 'anon kataloqu oxuyur';
  begin
    perform public.issue_certificate('a@adpk.edu.az', 'Saxta');
    raise exception 'student-issued';
  exception when insufficient_privilege then null;
  end;
  assert not has_table_privilege('authenticated','public.certificates','insert'), 'birbaşa sertifikat yazmaq mümkündür';
  insert into public.project_submissions (title, description) values ('Ideya','Təsvir');
  begin
    update public.project_submissions set status='approved' where user_id=auth.uid();
  exception when insufficient_privilege then null;
  end;
  assert (select status from public.project_submissions where user_id=auth.uid())='pending', 'istifadəçi təqdimi özü təsdiqlədi';
  begin
    perform public.review_project_submission((select id from public.project_submissions limit 1), true, '');
    raise exception 'student-approved';
  exception when insufficient_privilege then null;
  end;
  assert (select count(*) from public.projects)=0, 'təsdiqsiz layihə dərc olundu';
  assert (select count(*) from public.project_member_counts())=0, 'boş komanda say göstərir';
  begin
    insert into public.project_members (project_id) values (gen_random_uuid());
    raise exception 'joined-missing';
  exception when foreign_key_violation or insufficient_privilege then null;
  end;
  assert not has_function_privilege('anon','public.project_team(uuid)','execute'), 'anon komanda üzvlərini görür';
  begin
    perform public.event_registrants(gen_random_uuid());
    raise exception 'student-listed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.add_achievement_winner(gen_random_uuid(), 'a@adpk.edu.az', '1');
    raise exception 'student-added-winner';
  exception when insufficient_privilege then null;
  end;
  assert (select count(*) from public.achievement_winners)=0, 'qalib siyahısı açıqdır';
  begin
    perform public.admin_stats();
    raise exception 'student-stats';
  exception when insufficient_privilege then null;
  end;
end $$;
-- Dostluq: razılığı olmayana istək getmir, yalnız ünvanlanan qəbul edir.
do $$ begin
  begin
    perform public.send_friend_request('00000000-0000-0000-0000-000000000002');
    raise exception 'sent-to-hidden';
  exception when sqlstate 'P0001' then
    if sqlerrm = 'sent-to-hidden' then raise; end if;
  end;
end $$;
reset role;
update public.profiles set show_in_directory = true where id = '00000000-0000-0000-0000-000000000002';
set local role authenticated;
select public.send_friend_request('00000000-0000-0000-0000-000000000002');
do $$ declare fid uuid; begin
  select id into fid from public.friendships limit 1;
  begin
    perform public.respond_friend_request(fid, true);
    raise exception 'requester-accepted-own';
  exception when sqlstate 'P0001' then
    if sqlerrm = 'requester-accepted-own' then raise; end if;
  end;
  assert not has_table_privilege('authenticated','public.friendships','insert'), 'dostluğu birbaşa yazmaq mümkündür';
end $$;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
select public.respond_friend_request((select id from public.friendships limit 1), true);
do $$ begin
  assert (select count(*) from public.my_friendships() where status = 'accepted') = 1, 'dostluq qəbul olunmadı';
end $$;
-- Mesajlaşma: yalnız dostlar, şikayət alan tərəfdən, moderasiya yalnız redaktor, bloklama hər şeyi kəsir.
select public.send_message('00000000-0000-0000-0000-000000000001', 'salam');
do $$ begin
  assert not has_table_privilege('authenticated','public.direct_messages','insert'), 'mesajı birbaşa yazmaq mümkündür';
  begin
    perform public.report_message((select id from public.direct_messages limit 1), 'x');
    raise exception 'sender-reported-own';
  exception when sqlstate 'P0001' then
    if sqlerrm = 'sender-reported-own' then raise; end if;
  end;
end $$;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select public.report_message((select id from public.direct_messages limit 1), 'spam');
do $$ begin
  begin
    perform public.reported_messages();
    raise exception 'student-moderated';
  exception when insufficient_privilege then null;
  end;
end $$;
select public.block_user('00000000-0000-0000-0000-000000000002');
do $$ begin
  assert (select count(*) from public.my_friendships()) = 0, 'bloklama dostluğu silmədi';
  begin
    perform public.send_message('00000000-0000-0000-0000-000000000002', 'salam');
    raise exception 'blocked-sent';
  exception when sqlstate 'P0001' then
    if sqlerrm = 'blocked-sent' then raise; end if;
  end;
end $$;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$ begin
  begin
    perform public.send_message('00000000-0000-0000-0000-000000000001', 'salam');
    raise exception 'sent-to-blocker';
  exception when sqlstate 'P0001' then
    if sqlerrm = 'sent-to-blocker' then raise; end if;
  end;
end $$;
-- Görüşlər: yazmaq yalnız redaktor, link isə qonağa göstərilmir.
reset role;
insert into public.meetings (title, starts_at, url, published) values ('Görüş', now() + interval '1 day', 'https://meet.example/abc', true);
set local role anon;
set local request.jwt.claim.sub = '';
do $$ begin
  assert (select count(*) from public.list_meetings()) = 1, 'qonaq görüşü görmür';
  assert (select url from public.list_meetings() limit 1) is null, 'qonaq linki görür';
end $$;
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$ begin
  assert (select url from public.list_meetings() limit 1) = 'https://meet.example/abc', 'üzv linki görmür';
  begin
    insert into public.meetings (title, starts_at, url) values ('Spam', now(), 'https://x.az');
    raise exception 'student-created-meeting';
  exception when insufficient_privilege then null;
  end;
end $$;
-- Məhdudiyyət: yalnız admin qoyur, istifadəçi özü götürə bilmir, məhdud istifadəçi aktiv ola bilmir.
do $$ begin
  begin
    perform public.restrict_user('00000000-0000-0000-0000-000000000002', 7);
    raise exception 'student-restricted-someone';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.profiles set restricted_until = null where id = auth.uid();
    raise exception 'self-unrestricted';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
update public.profiles set restricted_until = now() + interval '1 day' where id = '00000000-0000-0000-0000-000000000002';
set local role authenticated;
do $$ begin
  assert public.is_restricted(), 'məhdudiyyət işləmir';
  begin
    perform public.send_friend_request('00000000-0000-0000-0000-000000000001');
    raise exception 'restricted-requested';
  exception when sqlstate 'P0001' then
    if sqlerrm = 'restricted-requested' then raise; end if;
  end;
  begin
    insert into public.project_submissions (title, description) values ('Ideya', 'Təsvir');
    raise exception 'restricted-submitted';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
