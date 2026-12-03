# DostEdu

Azərbaycan Dövlət Pedaqoji Kolleci və J.K. Bukenov adına Qaraqanda kollecinin birgə platforması.

- Açmaq üçün `index.html` faylını brauzerdə açın (qurulum lazım deyil).
- Tema: Sosial İş layihəsinin tam token dəsti (açıq/tünd/Studio), ağ rejim standartdır; rejim: Açıq / Tünd / Sistem. Panel Supabase Studio üslubundadır (üzən dock + Menyu).
- Demo: giriş səhifəsində "Demo admin" və "Demo koordinator" düymələri. Məlumat brauzerin localStorage-ində saxlanılır.
- Rollar: tələbə, müəllim, inzibati heyət, kollec koordinatoru, admin.
- Bölmələr: ana səhifə, haqqımızda (birgə bəyanat, koordinatorlar), xəbərlər və tədbirlər, layihələr, resurslar, nailiyyətlər, iştirakçılar (axtarış, dost ol, mesaj), mesajlar, sertifikatlar, idarəetmə, fəaliyyət jurnalı, görünüş.
- Supabase hələ qurulmayıb. `db` obyekti, `seed()` və `localStorage` blokları sonradan Supabase servisləri ilə əvəz olunacaq.

- Fayllar: `index.html`, `favicon.svg`, `manifest.webmanifest`, `DESIGN_NOTES.md`.
- Supabase qurması və RTF üzrə status: `SUPABASE_HANDOFF.md` (AI üçün təlimat); konsepsiya: `DostEdu_platformasi.rtf`.
- Dil seçimi: başlıqdakı AZ / ҚАЗ / EN seçimi (S.ui.lang). Tərcümələr `DT` cədvəlindədir (sətir: az|kk|en); yeni mətn üçün sətir əlavə edin. Tədbir/xəbər/layihə kimi kontent tərcümə olunmur.
