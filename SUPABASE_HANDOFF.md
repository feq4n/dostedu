# DostEdu — Supabase qurması üçün AI təlimatı

Bu faylı oxuyan AI: məqsəd `index.html` saytını **dizaynı və davranışı dəyişmədən** localStorage-dən Supabase-ə keçirməkdir. Konsepsiya mənbəyi: `DostEdu_platformasi.rtf` (kodlaşdırma pozula bilər; mətn Azərbaycan dilindədir). Əvvəl bu faylı, sonra `README.md`, `DESIGN_NOTES.md` və `index.html`-i oxu.

## 1. Qaydalar
- Mövcud UI, dizayn tokenləri, marşrutlar (`#home`, `#panel` ...), rollar və Azərbaycan dilindəki mətnlər dəyişməsin.
- Dəyişən yer: `index.html`-də `/* Məlumat qatı */` bloku (`seed()`, `S`, `save()`, `db`) və `S`-i birbaşa dəyişən handlerlər (bölmə 4).
- Sayt tək fayldır; build alətsiz qalsın (Supabase JS `<script>` ilə CDN-dən, versiya pinli).
- `service_role` açarı heç vaxt brauzer koduna yazılmasın. Yalnız `anon` açarı + RLS.
- Yeni UI mətni əlavə edəndə `DT` tərcümə cədvəlinə (az|kk|en) sətir əlavə et.
- İşi bitirəndən sonra bu faylın 2-ci bölməsindəki statusu yenilə.

## 2. RTF-ə görə status

### Edilib (saytda işləyir, demo/localStorage ilə)
| RTF tələbi | Saytda |
|---|---|
| Veb-portal, kompüter və mobil | Responsiv sayt, `manifest.webmanifest`, `favicon.svg` |
| 1. Ünsiyyət və əməkdaşlıq | İştirakçı profilləri, axtarış/filtr, "Dost ol", mesajlar (`panel-msgs`) |
| 2. Tədbirlər və elanlar | Tədbirlər, qeydiyyat/ləğv, xəbərlər, banner elanı, maraqlara uyğun nişan |
| 3. Akademik əməkdaşlıq | Resurslar (Təqdimatlar, Metodik vəsaitlər, Tədris materialları), admin əlavə edir |
| 4. Birgə layihələr | Layihələr, iştirakçı təklifi (təsdiqə qədər gizli), Qoşul/Çıx |
| 5. Mədəniyyət və dostluq | `#culture` bölməsi (statik mətn) |
| 6. Nailiyyətlər və sertifikatlar | `#awards`, "Sertifikatlarım", çap/PDF |
| 7. İşləmə mexanizmi | Qeydiyyat + profil, rollar (tələbə/müəllim/inzibati/koordinator/admin), koordinatorlar tədbir/xəbər/layihə yerləşdirir, statistika + CSV, fəaliyyət jurnalı |
| 6 əsas bölmə | Ana səhifə, Haqqımızda, Xəbərlər və tədbirlər, Layihələr, Elektron resurslar, İştirakçı profilləri |
| Sonrakı mərhələ | Mesajlaşma, dost tapmaq, rəqəmsal sertifikat artıq var |
| Birgə bəyanat | Haqqımızda-da mətn kimi; icra mərhələləri və idarəetmə qaydaları göstərilir |
| Çoxdillilik (əlavə) | AZ / ҚАЗ / EN, `DT` cədvəli |
| Supabase (kod və sxem) | `supabase/schema.sql` (cədvəllər, RLS, triggerlər, seed); `index.html`-də `SB_URL`/`SB_KEY` doludursa Supabase rejimi, boşdursa demo rejim. RLS Postgres-də 2 istifadəçi ilə yoxlanıb (rol dəyişmə, başqasının mesajı, təsdiqsiz layihə, admin əməliyyatları) |
| Real giriş | E-poçt + birdəfəlik link (`signInWithOtp`, PKCE); `shouldCreateUser:false` girişdə, qeydiyyatda profil sahələri `user_metadata` ilə triggerə ötürülür; demo düymələri Supabase rejimində gizlədilir |
| Fəaliyyət jurnalı | Server tərəfində `audit_trg` ilə yazılır, yalnız admin oxuyur |

### Edilməyib (növbəti işlər)
1. **Supabase layihəsinin özü**: layihə yaradılmalı, `supabase/schema.sql` işə salınmalı, açarlar `index.html`-ə yazılmalı, ilk admin təyin olunmalıdır (README → "Supabase qurulumu"). Bu AI mühitində layihə yaradıla bilmədiyi üçün canlı bazada test edilməyib; yalnız lokal Postgres + saxta müştəri ilə yoxlanıb.
2. **Brauzerdə real test**: iki fərqli brauzerlə (bölmə 7) canlı layihədə yoxlanmalıdır. Giriş linki üçün Authentication → URL Configuration-da sayt ünvanı əlavə edilməlidir.
3. **Canlı görüşlər**: RTF-də "sonrakı mərhələ"; tədbirə görüş linki sahəsi və ya video əlaqə yoxdur.
4. **Digər təhsil müəssisələrinin qoşulması**: yalnız iki kollec (`COL` sabiti) var; `colleges` cədvəli ilə genişlənməlidir.
5. **Kontentin çoxdilliliyi**: tədbir/xəbər/layihə adları tək dildədir.
6. **Fayl yükləmə**: resurslar yalnız keçid (URL) saxlayır; Supabase Storage ilə fayl yükləmə yoxdur.
7. **Rəsmi birgə bəyanat**: mətn var, imzalı sənəd/PDF yoxdur (kollec rəhbərliyi təqdim etməlidir).
8. **Məsul şəxslərin təyini**: koordinator rolu admin tərəfindən verilir; kollec başına rəsmi məsul şəxs təsdiq axını yoxdur.
9. **Məxfilik/istifadə qaydaları səhifəsi**: RTF-də "razılaşdırılmalıdır"; yalnız qısa kartlar var, ayrıca hüquqi mətn yoxdur.
10. **Resurs və xəbərlərin istifadəçi tərəfindən təklifi** (layihədəki təsdiq axını kimi): yoxdur.
11. **Bildirişlər** (e-poçt): yoxdur.
12. **Offline/service worker**: manifest var, service worker yoxdur.

## 3. Cari məlumat modeli (`S` obyekti, localStorage açarı `dostedu`)
```
ui: { t:'light|dark|system', p:'green|blue|violet|orange', banner:'', lang:'az|kk|en' }
me: userId
users:    { id, name, email, college:'az'|'kz', role:'student|teacher|staff|coordinator|admin', interests:'a, b', friends:[userId] }
events:   { id, when, title, kind, regs:[userId] }
projects: { id, when, title, kind, text, st?:'pending'|'ok', by?:userId, mem:[userId] }   // st boşdursa təsdiqlənmiş sayılır
resources:{ id, title, kind:'Təqdimatlar|Metodik vəsaitlər|Tədris materialları', url }
news:     { id, when, title, text }
awards:   { id, title, who:userId, when }
msgs:     { id, from, to, text, at, read }
audit:    { at, who, a, k, t }          // son 300
```
`id` prefiksləri: u, e, p, n, m ... (`db.add` yaradır). Seed: 1 admin (`u0`), 2 koordinator (`c1` AZ, `c2` KZ), 5 tədbir, 3 layihə, 3 xəbər.

## 4. Supabase sxemi (təklif)
```sql
create table colleges (id text primary key, name text not null);
insert into colleges values ('az','Azərbaycan Dövlət Pedaqoji Kolleci'),('kz','J.K. Bukenov adına Qaraqanda kolleci');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null, email text not null,
  college text references colleges(id) default 'az',
  role text not null default 'student' check (role in ('student','teacher','staff','coordinator','admin')),
  interests text default '', created_at timestamptz default now());

create table friendships (a uuid references profiles on delete cascade, b uuid references profiles on delete cascade, primary key (a,b));
create table events (id uuid primary key default gen_random_uuid(), when_text text, title text not null, kind text, created_by uuid references profiles);
create table event_regs (event_id uuid references events on delete cascade, user_id uuid references profiles on delete cascade, primary key (event_id,user_id));
create table projects (id uuid primary key default gen_random_uuid(), when_text text, title text not null, kind text, body text,
  status text not null default 'pending' check (status in ('pending','approved')), created_by uuid references profiles);
create table project_members (project_id uuid references projects on delete cascade, user_id uuid references profiles on delete cascade, primary key (project_id,user_id));
create table resources (id uuid primary key default gen_random_uuid(), title text not null, kind text not null, url text);
create table news (id uuid primary key default gen_random_uuid(), when_text text, title text not null, body text);
create table awards (id uuid primary key default gen_random_uuid(), title text not null, user_id uuid references profiles, when_text text);
create table messages (id uuid primary key default gen_random_uuid(), from_id uuid references profiles, to_id uuid references profiles, body text not null, read boolean default false, created_at timestamptz default now());
create table audit_log (id bigserial primary key, at timestamptz default now(), who uuid references profiles, action text, kind text, title text);
create table settings (key text primary key, value text);   -- banner, rəng və s.
```
Qeyd: seed layihələri `status='approved'`. Yeni qeydiyyatda `profiles` sətri trigger ilə və ya girişdən sonra yaradılsın; `role` yalnız `student|teacher|staff` ola bilər (istifadəçi özünə admin/koordinator verə bilməz).

### RLS qaydaları
- `profiles`: giriş etmiş hamı oxuyur; istifadəçi yalnız öz `name/college/interests`-ini dəyişir; `role`-u yalnız admin dəyişir (kolon üçün ayrıca funksiya/trigger).
- `events`, `news`, `resources`, `awards`: hamı oxuyur (ictimai səhifələr üçün `anon` də); yazmanı koordinator və admin edir. `awards` yazmasını koordinator/admin.
- `event_regs`, `project_members`, `friendships`: istifadəçi yalnız öz sətrini əlavə/silir; sayğac üçün oxumaq açıqdır.
- `projects`: `approved` hamıya görünür; `pending` yalnız təklif edənə və koordinator/admin-ə; istifadəçi yalnız `status='pending'` ilə əlavə edir; `approved`-a yalnız koordinator/admin keçirir.
- `messages`: yalnız göndərən və alan oxuyur; göndərən yalnız öz adından yazır; alan `read` sahəsini dəyişir.
- `audit_log`: yalnız admin oxuyur; yazma server tərəfində (trigger və ya `security definer` funksiya).
- `settings`: hamı oxuyur, yalnız admin yazır.

## 5. Kodda əvəz ediləcək yerlər (`index.html`)
| Yer | İndi | Supabase ilə |
|---|---|---|
| `seed()`, `S`, `save()` | localStorage | `load()` ilə cədvəllərdən `S` yığmaq; yazma əməliyyatları API çağırışı |
| `db.add/upd/del` | `S`-i dəyişir + `log` | insert/update/delete + `audit_log` |
| login submit (`f==='login'`) | e-poçtla tapır | `signInWithOtp` və ya parol; "Demo admin/koordinator" düymələrini silmək və ya test mühitinə bağlamaq |
| register submit (`f==='reg'`) | `S.users.push` | `signUp` + `profiles` insert |
| `a==='reg'` (tədbir) | `ev.regs` toggle | `event_regs` insert/delete |
| `a==='fr'` | `u.friends` toggle | `friendships` |
| `a==='join'`, `a==='appr'`, `prop` submit | `projects` / `mem` | `project_members`, `status` update |
| `change [data-role]`, `a==='udel'` | `S.users` | `profiles.role` update (admin); silmək üçün edge function |
| `msg` submit, `panel-msgs` açılanda `read=1` | `S.msgs` | `messages` insert/update |
| `banner`, `pre`, `mode` | `S.ui` | banner → `settings`; rəng/tema/dil istifadəçi başına localStorage-də qala bilər |
| `a==='csv'` | `S`-dən hesablayır | eyni məntiq, məlumat Supabase-dən |
| `log()` | `S.audit` | `audit_log` |
Render sinxrondur: yükləmə zamanı `.skeleton` sinfindən istifadə et, `render()` yalnız `S` doldurulandan sonra işləsin. Xətalarda `toast` ilə Azərbaycan dilində mesaj göstər.

## 6. İş ardıcıllığı
1. Supabase layihəsi yarat, bölmə 4-dəki SQL və RLS-i tətbiq et, `supabase/schema.sql` kimi repoya əlavə et.
2. Seed məlumatını SQL kimi köçür (tədbirlər, layihələr, xəbərlər, 2 koordinator hesabı üçün təlimat).
3. Auth + profil yaratma + rol qoruması.
4. Oxuma (ictimai səhifələr), sonra yazma əməliyyatları.
5. Mesajlar, dostluq, sertifikatlar.
6. Statistika/CSV və audit jurnalı.
7. Test: iki fərqli istifadəçi ilə RLS yoxla (tələbə admin əməliyyatı edə bilməməlidir, başqasının mesajını oxuya bilməməlidir).
8. Bölmə 2-ni yenilə, `README.md`-ni Supabase qurulumu ilə tamamla.

## 7. Qəbul meyarları
- UI əvvəlki kimi görünür və işləyir; yeniləndikdən sonra məlumat qalır, iki fərqli brauzerdə eyni məlumat görünür.
- Tələbə/müəllim `role`-u dəyişə, başqasının mesajını oxuya, təsdiqsiz layihəni dərc edə bilmir.
- Konsolda xəta yoxdur; mobil və masaüstündə ilkin funksional testlər keçir.
