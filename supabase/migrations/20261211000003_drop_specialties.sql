-- Köhnə ixtisas/qrup modelinin tam silinməsi.
CREATE OR REPLACE FUNCTION public.forms_validate()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  f    jsonb;
  o    jsonb;
  opts jsonb;
  ids  text[] := '{}';
  fid  text;
  ft   text;
begin

  for f in select value from jsonb_array_elements(new.fields) loop
    if jsonb_typeof(f) <> 'object' then raise exception 'invalid-form'; end if;

    fid := f ->> 'id';
    ft  := f ->> 'type';
    if coalesce(jsonb_typeof(f -> 'id'), '') <> 'string' or fid !~ '^[a-z][a-z0-9_]{0,39}$' or fid = any (ids) then
      raise exception 'invalid-form';
    end if;
    ids := ids || fid;

    if coalesce(jsonb_typeof(f -> 'type'), '') <> 'string'
       or ft not in ('text', 'textarea', 'number', 'email', 'date', 'radio', 'select', 'checkbox', 'scale') then
      raise exception 'invalid-form';
    end if;
    if coalesce(jsonb_typeof(f -> 'label'), '') <> 'string' or char_length(btrim(f ->> 'label')) not between 1 and 200 then
      raise exception 'invalid-form';
    end if;
    if (f ? 'required') and jsonb_typeof(f -> 'required') <> 'boolean' then raise exception 'invalid-form'; end if;
    if (f ? 'help') and (jsonb_typeof(f -> 'help') <> 'string' or char_length(f ->> 'help') > 500) then
      raise exception 'invalid-form';
    end if;

    if ft in ('radio', 'select', 'checkbox') then
      opts := f -> 'options';
      if coalesce(jsonb_typeof(opts), '') <> 'array' or jsonb_array_length(opts) not between 1 and 50 then
        raise exception 'invalid-form';
      end if;
      for o in select value from jsonb_array_elements(opts) loop
        if jsonb_typeof(o) <> 'string' or char_length(btrim(o #>> '{}')) not between 1 and 200 then
          raise exception 'invalid-form';
        end if;
      end loop;
      if (select count(distinct x) from jsonb_array_elements_text(opts) x) <> jsonb_array_length(opts) then
        raise exception 'invalid-form';
      end if;
    end if;
  end loop;

  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.submit_form(p_form_id uuid, p_answers jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  uid   uuid := (select auth.uid());
  f     public.forms%rowtype;
  me    record;
  fld   jsonb;
  item  jsonb;
  fid   text;
  ft    text;
  req   boolean;
  v     jsonb;
  vt    text;
  is_empty boolean;
  txt   text;
  num   numeric;
  d     date;
  clean jsonb := '{}'::jsonb;
  r_name  text;
  r_email text;
begin
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or octet_length(p_answers::text) > 60000 then
    raise exception 'invalid-answers';
  end if;

  select * into f from public.forms where id = p_form_id and status = 'published';
  if not found then raise exception 'form-unavailable'; end if;
  if f.closes_at is not null and f.closes_at <= now() then raise exception 'form-closed'; end if;


  -- Cavab verənin kimliyi: yalnız girişli istifadəçi üçün (profildən); qonaq anonim qalır (r_name, r_email = NULL)
  if uid is not null then
    select btrim(p.first_name || ' ' || p.last_name), lower(p.email) into r_name, r_email
      from public.profiles p where p.id = uid;
    if r_email is null then
      select lower(u.email) into r_email from auth.users u where u.id = uid;
    end if;
  end if;

  for fld in select value from jsonb_array_elements(f.fields) loop
    fid := fld ->> 'id';
    ft  := fld ->> 'type';
    req := coalesce((fld ->> 'required')::boolean, false);
    v   := p_answers -> fid;
    vt  := jsonb_typeof(v);

    is_empty := case
      when v is null then true
      when vt = 'null' then true
      when vt = 'string' then btrim(v #>> '{}') = ''
      when vt = 'array' then jsonb_array_length(v) = 0
      else false
    end;
    if is_empty then
      if req then raise exception 'invalid-answers'; end if;
      continue;
    end if;

    case ft
      when 'text', 'textarea', 'email' then
        if vt <> 'string' then raise exception 'invalid-answers'; end if;
        txt := btrim(v #>> '{}');
        if char_length(txt) > (case when ft = 'textarea' then 4000 else 500 end) then
          raise exception 'invalid-answers';
        end if;
        if ft = 'email' and txt !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
          raise exception 'invalid-answers';
        end if;
        clean := clean || jsonb_build_object(fid, txt);

      when 'number' then
        if vt <> 'number' then raise exception 'invalid-answers'; end if;
        num := (v #>> '{}')::numeric;
        if abs(num) > 1000000000000 then raise exception 'invalid-answers'; end if;
        clean := clean || jsonb_build_object(fid, num);

      when 'scale' then
        if vt <> 'number' then raise exception 'invalid-answers'; end if;
        num := (v #>> '{}')::numeric;
        if num <> trunc(num) or num < 1 or num > 5 then raise exception 'invalid-answers'; end if;
        clean := clean || jsonb_build_object(fid, num);

      when 'date' then
        if vt <> 'string' or (v #>> '{}') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
          raise exception 'invalid-answers';
        end if;
        begin
          d := (v #>> '{}')::date;
        exception when others then
          raise exception 'invalid-answers';
        end;
        if d < date '1900-01-01' or d > date '2100-12-31' then raise exception 'invalid-answers'; end if;
        clean := clean || jsonb_build_object(fid, to_char(d, 'YYYY-MM-DD'));

      when 'radio', 'select' then
        if vt <> 'string' or not ((fld -> 'options') @> v) then raise exception 'invalid-answers'; end if;
        clean := clean || jsonb_build_object(fid, v);

      when 'checkbox' then
        if vt <> 'array' or jsonb_array_length(v) > 50 then raise exception 'invalid-answers'; end if;
        for item in select value from jsonb_array_elements(v) loop
          if jsonb_typeof(item) <> 'string' or not ((fld -> 'options') @> item) then
            raise exception 'invalid-answers';
          end if;
        end loop;
        if (select count(distinct x) from jsonb_array_elements_text(v) x) <> jsonb_array_length(v) then
          raise exception 'invalid-answers';
        end if;
        clean := clean || jsonb_build_object(fid, v);

      else
        raise exception 'invalid-answers';
    end case;
  end loop;

  if uid is not null then
    begin
      insert into public.form_submissions (form_id, user_id) values (f.id, uid);
    exception when unique_violation then
      raise exception 'form-already-submitted';
    end;
  end if;

  begin
    insert into public.form_responses (form_id, answers, respondent_id, respondent_name, respondent_email)
    values (f.id, clean, uid, r_name, r_email);
  exception when unique_violation then
    raise exception 'form-already-submitted';
  end;
end;
$function$;

CREATE OR REPLACE FUNCTION public.notify_on_form_published()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v jsonb;
  t text;
  b text;
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    v := jsonb_build_object('title', left(new.title, 300));
    t := left(btrim(public.notif_text('form.title', 'Sosial İş: yeni form açıldı', v)), 160);
    b := left(public.notif_text('form.body', '{title}', v), 300);
    insert into public.notifications (user_id, kind, title, body, href)
    select p.id, 'form', t, b, '/f/' || new.slug
    from public.profiles p
    where p.role = 'student';
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.staff_messages_before_insert()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  s_name text;
  s_group text;
  r_name text;
begin
  new.status := 'sent';
  new.read_at := null;
  new.created_at := now();
  new.subject := btrim(new.subject);
  new.message := btrim(new.message);
  new.sender_verified := new.sender_id is not null;

  if new.sender_id is not null then
    select btrim(p.first_name || ' ' || p.last_name), case p.college::text when 'az' then 'ADPK' when 'kz' then 'Bukenov kolleci' end
      into s_name, s_group
    from public.profiles p
    where p.id = new.sender_id;
    if s_name is null then
      raise exception 'login-required' using errcode = '42501';
    end if;
    s_group := coalesce(s_group, new.sender_group);
  else
    s_name := new.sender_name;
    s_group := new.sender_group;
  end if;

  s_name := btrim(regexp_replace(coalesce(s_name, ''), '\s+', ' ', 'g'));
  s_group := btrim(regexp_replace(coalesce(s_group, ''), '\s+', ' ', 'g'));

  if s_name = '' or char_length(s_name) > 100 then
    raise exception 'invalid-sender-name' using errcode = '23514';
  end if;
  if s_group = '' or char_length(s_group) > 50 then
    raise exception 'invalid-sender-group' using errcode = '23514';
  end if;

  if new.sender_id is not null and new.sender_id = new.recipient_id then
    raise exception 'message-self' using errcode = '23514';
  end if;

  select t.full_name into r_name
  from public.team_members t
  join public.profiles p on p.id = t.profile_id
  where t.profile_id = new.recipient_id and t.active and p.role in ('admin', 'editor');
  if r_name is null then
    raise exception 'invalid-recipient' using errcode = '23514';
  end if;

  new.sender_key := coalesce(new.sender_id::text, 'guest:' || md5(lower(s_name) || '|' || lower(s_group)));
  new.client_key := case when new.sender_id is null then public.staff_message_client_key() else null end;

  -- Serialize quota checks for this sender, and for guest recipient/IP buckets.
  perform pg_advisory_xact_lock(hashtextextended(lock_key, 0))
  from unnest(array[
    'staff-sender:' || new.sender_key,
    case when new.sender_id is null then 'staff-recipient:' || new.recipient_id::text else null end,
    case when new.sender_id is null then 'staff-client:' || new.client_key else null end
  ]) as keys(lock_key)
  where lock_key is not null
  order by lock_key;

  if new.sender_id is null and new.client_key is null then
    raise exception 'client-key-required' using errcode = '42501';
  end if;

  if (select count(*) from public.staff_messages m
      where m.sender_key = new.sender_key and m.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'message-rate-limit' using errcode = '54000';
  end if;

  if new.sender_id is null then
    if (select count(*) from public.staff_messages m
        where m.client_key = new.client_key and m.created_at > now() - interval '1 hour') >= 5 then
      raise exception 'message-rate-limit' using errcode = '54000';
    end if;
    if (select count(*) from public.staff_messages m
        where m.sender_id is null and m.recipient_id = new.recipient_id
          and m.created_at > now() - interval '1 hour') >= 30 then
      raise exception 'message-rate-limit' using errcode = '54000';
    end if;
  end if;

  new.sender_name := s_name;
  new.sender_group := s_group;
  new.recipient_name := r_name;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.profiles_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if not public.super_admin_maintenance_on() then
    if new.is_super_admin is distinct from old.is_super_admin then
      raise exception 'super-admin-protected' using errcode = '42501';
    end if;
    if old.is_super_admin and (new.role is distinct from old.role or new.id is distinct from old.id) then
      raise exception 'super-admin-protected' using errcode = '42501';
    end if;
  end if;

  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.email is distinct from old.email
       or new.firebase_uid is distinct from old.firebase_uid
       or new.created_at is distinct from old.created_at
       or new.degree is distinct from old.degree then
      raise exception 'Bu sahələr dəyişdirilə bilməz' using errcode = '42501';
    end if;

    if new.role is distinct from old.role
       and not (public.is_admin() and old.id <> (select auth.uid())) then
      raise exception 'Rolu dəyişmək icazəsi yoxdur' using errcode = '42501';
    end if;

    if old.id <> (select auth.uid())
       and (new.first_name, new.last_name)
           is distinct from
           (old.first_name, old.last_name) then
      raise exception 'Başqasının profilini dəyişmək icazəsi yoxdur' using errcode = '42501';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$function$;

drop policy forms_select on public.forms;
drop policy forms_select_anon on public.forms;
create policy forms_select on public.forms for select to authenticated using (public.is_admin() or status = 'published');
create policy forms_select_anon on public.forms for select to anon using (status = 'published');
drop function public.form_visible_to_me(text, text[], text[]);
alter table public.forms drop column audience_mode, drop column audience_specialties, drop column audience_groups;
alter table public.materials drop column specialty, drop column group_name;
alter table public.profiles drop column specialty, drop column group_name;
drop table public.groups;
drop table public.specialties;
