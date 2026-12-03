# DostEdu (sosial-is bazası üzərində) — status

Əsas: sosial-is layihəsinin kopyası. Giriş (şifrə + 6 rəqəmli kod + şifrə bərpası + Turnstile), marşrutlar (/login, /dashboard, /admin), dock + Menyu, çıxış, admin qabığı, Görünüş, fəaliyyət jurnalı olduğu kimi qalır.

## Edilib (yoxlanıb: `tsc` src üzrə xətasız, `vite build` keçir)
- ADPK-ya aid modullar silindi: dərs cədvəli, kolloqium, tələbə siyahısı, ixtisaslar, formalar, əməkdaşlar.
- Qeydiyyat və Profil: ixtisas/qrup əvəzinə kollec + rol + maraqlar (`CollegeFields`).
- Rollar: student, teacher, staff, editor (= kollec koordinatoru), admin.
- Ana səhifə, Haqqımızda, Kabinet: iki kollec kartları, profil xülasəsi.
- Naviqasiya, SEO, admin bələdçisi və ilkin sayt konfiqurasiyasından silinmiş səhifələrə keçidlər çıxarıldı.

## Qalır
1. Supabase: yeni miqrasiya (profiles.college/interests, handle_new_user tətiyi rolu student/teacher/staff ilə məhdudlaşdırsın, köhnə ixtisas/qrup/roster/timetable/colloquium/forms cədvəlləri çıxarılsın; dostedu cədvəlləri: friendships, event_regs, projects, project_members, awards, messages).
2. Yeni bölmələr (sosial-is naxışı ilə): İştirakçılar (/people, axtarış, Dost ol), Layihələr (təklif/təsdiq/Qoşul), Mədəniyyət və dostluq, Nailiyyətlər və sertifikatlar, iştirakçılar arası mesajlar, tədbirə qeydiyyat, CSV statistika.
3. Çoxdillilik AZ/ҚАЗ/EN.
4. Brendinq: loqo, `texts.ts`, `siteConfig.ts`, PWA ikonları, e-poçt şablonları (hələ Sosial İş/ADPK izləri var).
5. `tests/`: ixtisas/qrup istifadə edən testlər yenilənməlidir (auth, email-domain, services, site-config-v2, staff-messages).
