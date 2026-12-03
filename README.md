# DostEdu

Azərbaycan Dövlət Pedaqoji Kolleci və J.K. Bukenov adına Qaraqanda kollecinin birgə platforması.

- Açmaq üçün `index.html` faylını brauzerdə açın (qurulum lazım deyil).
- Tema: Sosial İş layihəsinin tam token dəsti (açıq/tünd/Studio), ağ rejim standartdır; rejim: Açıq / Tünd / Sistem. Panel Supabase Studio üslubundadır (üzən dock + Menyu).
- Demo: giriş səhifəsində "Demo admin" və "Demo koordinator" düymələri. Məlumat brauzerin localStorage-ində saxlanılır.
- Rollar: tələbə, müəllim, inzibati heyət, kollec koordinatoru, admin.
- Bölmələr: ana səhifə, haqqımızda (birgə bəyanat, koordinatorlar), xəbərlər və tədbirlər, layihələr, resurslar, nailiyyətlər, iştirakçılar (axtarış, dost ol, mesaj), mesajlar, sertifikatlar, idarəetmə, fəaliyyət jurnalı, görünüş.
- Supabase: kod hazırdır (`supabase/schema.sql` + `index.html` məlumat qatı). `SB_URL` və `SB_KEY` boşdursa sayt əvvəlki kimi demo rejimdə (localStorage) işləyir.

## Supabase qurulumu
1. supabase.com-da layihə yaradın; **SQL Editor**-də `supabase/schema.sql` faylını bütöv işə salın.
2. **Authentication → URL Configuration**: Site URL və Redirect URL-ə saytın ünvanını yazın (məs. `https://sizin-sayt/`). E-poçt provayderi açıq olmalıdır.
3. **Vercel**: Settings → Environment Variables-də `SUPABASE_URL` (Project URL) və `SUPABASE_ANON_KEY` (anon/publishable açar) əlavə edin (Production və Preview), sonra redeploy edin. `build.mjs` onları build zamanı `index.html`-ə yazır, `vercel.json` hazırdır. Lokal işlətmək üçün `index.html`-dəki `SB_URL`/`SB_KEY` sətrini əl ilə doldura bilərsiniz. `service_role` açarını heç yerə yazmayın.
4. Saytda admin və iki koordinator üçün qeydiyyatdan keçin, sonra `schema.sql`-in sonundakı `update profiles set role = …` əmrlərini SQL Editor-də işə salın. Sonrakı rollar İdarəetmə səhifəsindən verilir.
5. Giriş parolsuzdur: e-poçta birdəfəlik link gəlir (Supabase-in standart e-poçt limiti aşağıdır, canlı istifadədən əvvəl öz SMTP-nizi qoşun).

- Fayllar: `index.html`, `favicon.svg`, `manifest.webmanifest`, `DESIGN_NOTES.md`, `supabase/schema.sql`.
- Supabase qurması və RTF üzrə status: `SUPABASE_HANDOFF.md` (AI üçün təlimat); konsepsiya: `DostEdu_platformasi.rtf`.
- Dil seçimi: başlıqdakı AZ / ҚАЗ / EN seçimi (S.ui.lang). Tərcümələr `DT` cədvəlindədir (sətir: az|kk|en); yeni mətn üçün sətir əlavə edin. Tədbir/xəbər/layihə kimi kontent tərcümə olunmur.
