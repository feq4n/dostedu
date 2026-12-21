# DostEdu — status

## Edilib
- Sosial iş/ADPK modulları silindi: dərs cədvəli, kollokvium, tələbə siyahısı, ixtisaslar, zəng cədvəli, Excel/ZIP köməkçiləri, import skriptləri və workflow.
- Qeydiyyat/Profil: kollec + rol + maraqlar; Ana səhifə və Haqqımızda: iki kollec kartları.
- Rollar: student, teacher, staff, editor (kollec koordinatoru), admin.
- Ictimai bölmələr: Ana səhifə, Haqqımızda, Elanlar, Tədbirlər, Elektron resurslar, Layihələr və müsabiqələr, Mədəniyyət və dostluq, Nailiyyətlər, Canlı görüşlər, Komanda, Əlaqə, Məxfilik, Qaydalar, sertifikat yoxlama (`/verify`).
- Kabinet: Icmal, Profil, Iştirakçılar (kataloq), Sertifikatlarım, Layihə təqdimlərim, Dostlar, Mesajlar (Chat), Saxlanılanlar, Bildirişlər, Formalar, Göndərilən mesajlar.
- Admin paneli: elanlar, materiallar, tədbirlər, qeydiyyatçılar, layihələr, təqdimlər, sertifikatlar, mədəniyyət, nailiyyətlər, qaliblər, görüşlər, statistika, hesabatlar (şikayətlər və moderasiya), formalar, istifadəçilər, komanda, FAQ, görünüş, jurnal, bələdçi.
- Verilənlər bazası: `supabase/migrations` içindəki bütün miqrasiyalar (`20261204000001_dostedu_pivot.sql` daxil olmaqla `20261213000004_restrict_and_unread.sql`-ə qədər) Supabase layihəsində tətbiq olunub; cədvəllər, sütunlar və funksiyalar yoxlanıldı. Köhnə `specialties`, `groups` və `profiles.specialty/group_name` silinib.
- Çoxdillilik qatı (AZ/KZ/EN): `src/lib/lang.ts` (dil seçimi, `localStorage`, `<html lang>`), `src/config/textsI18n.ts` (qazax və ingilis tərcümələri), `LangSwitch` düyməsi ictimai başlıqda və kabinet/admin başlığında. `useText` və `useNavItems` dilə görə işləyir.
- Tərcümə olunanlar: mətn reyestrindəki bütün açarlar, menyu adları, ictimai başlıq və footer, kabinet/admin qabığı, giriş və qeydiyyat səhifələri (etiketlər və yoxlama mesajları), ana səhifənin giriş bölməsi. `tests/i18n.test.ts` tərcümələrin tamlığını və yer tutucuların uyğunluğunu yoxlayır.

## Qalır
1. Çoxdillilik: qalan səhifələrin içindəki sərt kodlanmış mətnlər (şifrə bərpası, formalar, profil, mesajlaşma, kabinet və admin səhifələrinin içi, kartlar, kollec kartları, xəta mesajları) hələ yalnız Azərbaycan dilindədir. Admin panelində dəyişdirilən mətnlər yalnız AZ dilinə aiddir; KZ/EN-də daxili tərcümə göstərilir. Sürətli keçidlərin adları, footer keçidləri, kateqoriya adları, bazadakı məzmun (elan, material, tədbir) və tarix formatı tərcümə olunmur.
2. `npm install` + `npm test` + `vite build` işlədilməyib.
3. Miqrasiya tarixçəsi: `20261211000001`–`20261213000004` arası 14 miqrasiya bazada tətbiq olunub, amma `supabase_migrations` qeydində yoxdur. `supabase db push` təkrar işlətməzdən əvvəl `supabase migration repair --status applied ...` lazımdır.
4. Texniki olmayan maddələr: iki kollecin rəhbərliyinin birgə bəyanatı, idarəetmə, məlumat qorunması və kontent nəzarəti üzrə razılaşma.
