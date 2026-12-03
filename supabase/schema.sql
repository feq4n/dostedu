-- DostEdu · Supabase sxemi (SUPABASE_HANDOFF.md, bölmə 4)
-- İstifadə: Supabase → SQL Editor-də bütöv faylı bir dəfə işə salın.
-- Yalnız `anon` açarı brauzerdə işlənir; bütün qoruma RLS və trigger-lərdədir.

create table colleges (id text primary key, name text not null);
insert into colleges values
  ('az','Azərbaycan Dövlət Pedaqoji Kolleci'),
  ('kz','J.K. Bukenov adına Qaraqanda kolleci');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null, email text not null,
  college text references colleges(id) default 'az',
  role text not null default 'student'
    check (role in ('student','teacher','staff','coordinator','admin')),
  interests text default '', created_at timestamptz default now());

create table friendships (a uuid references profiles on delete cascade, b uuid references profiles on delete cascade, primary key (a,b));
create table events (id uuid primary key default gen_random_uuid(), seq bigint generated always as identity, when_text text, title text not null, kind text, created_by uuid references profiles default auth.uid());
create table event_regs (event_id uuid references events on delete cascade, user_id uuid references profiles on delete cascade, primary key (event_id,user_id));
create table projects (id uuid primary key default gen_random_uuid(), seq bigint generated always as identity, when_text text, title text not null, kind text, body text,
  status text not null default 'pending' check (status in ('pending','approved')), created_by uuid references profiles default auth.uid());
create table project_members (project_id uuid references projects on delete cascade, user_id uuid references profiles on delete cascade, primary key (project_id,user_id));
create table resources (id uuid primary key default gen_random_uuid(), seq bigint generated always as identity, title text not null, kind text not null, url text);
create table news (id uuid primary key default gen_random_uuid(), seq bigint generated always as identity, when_text text, title text not null, body text);
create table awards (id uuid primary key default gen_random_uuid(), seq bigint generated always as identity, title text not null, user_id uuid references profiles on delete set null, when_text text);
create table messages (id uuid primary key default gen_random_uuid(), from_id uuid references profiles on delete cascade, to_id uuid references profiles on delete cascade, body text not null check (char_length(body) <= 1000), read boolean default false, created_at timestamptz default now());
create table audit_log (id bigserial primary key, at timestamptz default now(), who uuid references profiles on delete set null, action text, kind text, title text);
create table settings (key text primary key, value text);

-- ===== Köməkçi funksiyalar =====
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;
create or replace function is_mgr() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role in ('coordinator','admin')) $$;

-- ===== Yeni istifadəçi → profil (rol yalnız student|teacher|staff) =====
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into profiles (id, name, email, college, role, interests) values (
    new.id,
    coalesce(nullif(trim(m->>'name'), ''), split_part(new.email, '@', 1)),
    new.email,
    case when m->>'college' in ('az','kz') then m->>'college' else 'az' end,
    case when m->>'role' in ('student','teacher','staff') then m->>'role' else 'student' end,
    left(coalesce(m->>'interests', ''), 300));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- ===== Rol və e-poçt qoruması (SQL Editor-dən auth.uid() boşdur → icazə verilir) =====
create or replace function guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() then
    new.role := old.role; new.email := old.email;
  end if;
  return new;
end $$;
create trigger profiles_guard before update on profiles for each row execute function guard_profile();

-- ===== Admin istifadəçi silir =====
create or replace function admin_delete_user(uid uuid) returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_admin() then raise exception 'icazə yoxdur'; end if;
  if uid = auth.uid() then raise exception 'özünüzü silə bilməzsiniz'; end if;
  delete from auth.users where id = uid;
end $$;
revoke all on function admin_delete_user(uuid) from public, anon;
grant execute on function admin_delete_user(uuid) to authenticated;

-- ===== Fəaliyyət jurnalı (yalnız server tərəfində yazılır) =====
create or replace function audit_trg() returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb := to_jsonb(coalesce(new, old)); act text; ttl text;
begin
  if tg_table_name = 'settings' then ttl := 'Sayt zolağı';
  elsif tg_table_name = 'profiles' then
    if tg_op <> 'UPDATE' or new.role = old.role then return null; end if;
    ttl := new.name || ' → ' || new.role;
  else ttl := coalesce(r->>'title', ''); end if;
  act := case tg_op when 'INSERT' then 'Əlavə' when 'UPDATE' then 'Dəyişiklik' else 'Silinmə' end;
  if tg_table_name = 'profiles' then act := 'Rol dəyişdi';
  elsif tg_table_name = 'projects' and tg_op = 'UPDATE' and to_jsonb(old)->>'status' = 'pending' and to_jsonb(new)->>'status' = 'approved' then act := 'Təsdiq'; end if;
  insert into audit_log (who, action, kind, title) values (auth.uid(), act, tg_table_name, ttl);
  return null;
end $$;
create trigger audit_events after insert or update or delete on events for each row execute function audit_trg();
create trigger audit_news after insert or update or delete on news for each row execute function audit_trg();
create trigger audit_projects after insert or update or delete on projects for each row execute function audit_trg();
create trigger audit_resources after insert or update or delete on resources for each row execute function audit_trg();
create trigger audit_awards after insert or update or delete on awards for each row execute function audit_trg();
create trigger audit_settings after insert or update on settings for each row execute function audit_trg();
create trigger audit_profiles after update on profiles for each row execute function audit_trg();

-- ===== RLS =====
alter table colleges enable row level security;        alter table profiles enable row level security;
alter table friendships enable row level security;     alter table events enable row level security;
alter table event_regs enable row level security;      alter table projects enable row level security;
alter table project_members enable row level security; alter table resources enable row level security;
alter table news enable row level security;            alter table awards enable row level security;
alter table messages enable row level security;        alter table audit_log enable row level security;
alter table settings enable row level security;

create policy colleges_read on colleges for select to anon, authenticated using (true);

-- profiles: girişli hamı oxuyur; ictimai səhifə üçün koordinatorlar anon-a da görünür
create policy profiles_read on profiles for select to anon, authenticated using (auth.uid() is not null or role = 'coordinator');
create policy profiles_update on profiles for update to authenticated using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

-- ictimai məzmun: hamı oxuyur, koordinator/admin yazır
create policy events_read on events for select to anon, authenticated using (true);
create policy events_write on events for all to authenticated using (is_mgr()) with check (is_mgr());
create policy news_read on news for select to anon, authenticated using (true);
create policy news_write on news for all to authenticated using (is_mgr()) with check (is_mgr());
create policy resources_read on resources for select to anon, authenticated using (true);
create policy resources_write on resources for all to authenticated using (is_mgr()) with check (is_mgr());
create policy awards_read on awards for select to anon, authenticated using (true);
create policy awards_write on awards for all to authenticated using (is_mgr()) with check (is_mgr());

-- qeydiyyat / üzvlük / dostluq: yalnız öz sətri
create policy regs_read on event_regs for select to anon, authenticated using (true);
create policy regs_add on event_regs for insert to authenticated with check (user_id = auth.uid());
create policy regs_del on event_regs for delete to authenticated using (user_id = auth.uid());
create policy members_read on project_members for select to anon, authenticated using (true);
create policy members_add on project_members for insert to authenticated with check (user_id = auth.uid());
create policy members_del on project_members for delete to authenticated using (user_id = auth.uid());
create policy friends_read on friendships for select to authenticated using (a = auth.uid());
create policy friends_add on friendships for insert to authenticated with check (a = auth.uid());
create policy friends_del on friendships for delete to authenticated using (a = auth.uid());

-- layihələr: approved hamıya; pending yalnız təklif edənə və koordinator/admin-ə
create policy projects_read on projects for select to anon, authenticated using (status = 'approved' or created_by = auth.uid() or is_mgr());
create policy projects_add on projects for insert to authenticated with check (created_by = auth.uid() and (is_mgr() or status = 'pending'));
create policy projects_upd on projects for update to authenticated using (is_mgr()) with check (is_mgr());
create policy projects_del on projects for delete to authenticated using (is_mgr());

-- mesajlar: yalnız göndərən və alan; alan yalnız `read` sahəsini dəyişir
create policy msgs_read on messages for select to authenticated using (from_id = auth.uid() or to_id = auth.uid());
create policy msgs_add on messages for insert to authenticated with check (from_id = auth.uid());
create policy msgs_upd on messages for update to authenticated using (to_id = auth.uid()) with check (to_id = auth.uid());
revoke update on messages from anon, authenticated;
grant update (read) on messages to authenticated;

create policy audit_read on audit_log for select to authenticated using (is_admin());
create policy settings_read on settings for select to anon, authenticated using (true);
create policy settings_write on settings for all to authenticated using (is_admin()) with check (is_admin());

-- ===== Seed =====
insert into events (when_text, title, kind) values
 ('Yanvar 2027','Rəqəmsal gələcək: süni intellekt və təhsil','Onlayn seminar'),
 ('Fevral 2027','Müasir sosial işçinin peşə kompetensiyaları','Ustad dərsi'),
 ('Mart 2027','Azərbaycan və Qazaxıstan: ortaq dəyərlər, ortaq gələcək','Beynəlxalq tələbə görüşü'),
 ('İyun 2027','Sosial iş və rəqəmsal texnologiyalar','Dəyirmi masa'),
 ('Dekabr 2027','Beynəlxalq əməkdaşlığın nəticələri və perspektivləri','Yekun görüş');
insert into projects (when_text, title, kind, body, status) values
 ('Aprel 2027','Rəqəmsal körpü','Birgə layihə','İT tələbələrinin rəqəmsal layihə və innovativ ideyaları.','approved'),
 ('May 2027','Bir ürək – iki ölkə','Sosial layihə','Sosial həssas qruplara dəstək və könüllülük təşəbbüsləri.','approved'),
 ('İyul 2027','Gənclər sülh və dostluq naminə','Media layihəsi','Mədəniyyətlərarası dialoq mövzusunda tələbə videoçarxları.','approved');
insert into news (when_text, title, body) values
 ('Dekabr 2026','DostEdu platforması istifadəyə verilir','İki kollecin birgə rəqəmsal məkanı ilk bölmələrlə fəaliyyətə başlayır.'),
 ('Dekabr 2026','Qeydiyyat açıqdır','Tələbə, müəllim və əməkdaşlar profil yaradıb tədbirlərə qoşula bilər.'),
 ('Yanvar 2027','Birgə bəyanat hazırlanır','Hər iki kollecin rəhbərliyinin iştirakı ilə DostEdu-nun yaradılması haqqında bəyanat təqdim olunacaq.');
insert into settings values ('banner','');
delete from audit_log;  -- seed qeydləri jurnalda görünməsin

-- ===== İlk admin və koordinatorlar =====
-- 1) Saytda həmin e-poçtlarla qeydiyyatdan keçin (giriş linki ilə təsdiqləyin).
-- 2) Sonra SQL Editor-də (rol yalnız burada və ya admin panelindən verilir):
--    update profiles set role = 'admin'       where email = 'SIZIN@EPOCT';
--    update profiles set role = 'coordinator' where email = 'KOORD.AZ@EPOCT';   -- college = 'az'
--    update profiles set role = 'coordinator', college = 'kz' where email = 'KOORD.KZ@EPOCT';
