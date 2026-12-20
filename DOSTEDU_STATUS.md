# DostEdu — status

## Edilib
- Sosial iş/ADPK modulları silindi: dərs cədvəli, kollokvium, tələbə siyahısı, ixtisaslar, zəng cədvəli, Excel/ZIP köməkçiləri, import skriptləri və workflow.
- Qeydiyyat/Profil: kollec + rol + maraqlar; Ana səhifə və Haqqımızda: iki kollec kartları.
- Rollar: student, teacher, staff, editor (kollec koordinatoru), admin.
- Ictimai bölmələr: Ana səhifə, Haqqımızda, Elanlar, Tədbirlər, Elektron resurslar, Layihələr və müsabiqələr, Mədəniyyət və dostluq, Nailiyyətlər, Canlı görüşlər, Komanda, Əlaqə, Məxfilik, Qaydalar, sertifikat yoxlama (`/verify`).
- Kabinet: Icmal, Profil, Iştirakçılar (kataloq), Sertifikatlarım, Layihə təqdimlərim, Dostlar, Mesajlar (Chat), Saxlanılanlar, Bildirişlər, Formalar, Göndərilən mesajlar.
- Admin paneli: elanlar, materiallar, tədbirlər, qeydiyyatçılar, layihələr, təqdimlər, sertifikatlar, mədəniyyət, nailiyyətlər, qaliblər, görüşlər, statistika, hesabatlar (şikayətlər və moderasiya), formalar, istifadəçilər, komanda, FAQ, görünüş, jurnal, bələdçi.
- Verilənlər bazası: `supabase/migrations` içindəki bütün miqrasiyalar (`20261204000001_dostedu_pivot.sql` daxil olmaqla `20261213000004_restrict_and_unread.sql`-ə qədər) Supabase layihəsində tətbiq olunub; cədvəllər, sütunlar və funksiyalar yoxlanıldı. Köhnə `specialties`, `groups` və `profiles.specialty/group_name` silinib.

## Qalır
1. Çoxdillilik AZ/KZ/EN: kodda i18n qatı yoxdur, interfeys mətnləri Azərbaycan dilindədir.
2. `npm install` + `npm test` + `vite build` işlədilməyib.
3. Miqrasiya tarixçəsi: `20261211000001`–`20261213000004` arası 14 miqrasiya bazada tətbiq olunub, amma `supabase_migrations` qeydində yoxdur. `supabase db push` təkrar işlətməzdən əvvəl `supabase migration repair --status applied ...` lazımdır.
4. Texniki olmayan maddələr: iki kollecin rəhbərliyinin birgə bəyanatı, idarəetmə, məlumat qorunması və kontent nəzarəti üzrə razılaşma.
