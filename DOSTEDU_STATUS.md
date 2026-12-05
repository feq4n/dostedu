# DostEdu — status

## Edilib
- Sosial iş/ADPK modulları silindi: dərs cədvəli (ictimai + şəxsi + admin), kollokvium, tələbə siyahısı, ixtisaslar, zəng cədvəli, Excel/ZIP köməkçiləri, import skriptləri və workflow.
- Qeydiyyat/Profil: kollec + rol + maraqlar (`CollegeFields`); Ana səhifə və Haqqımızda: iki kollec kartları; kabinet icmalı yeniləndi.
- Rollar: student, teacher, staff, editor (kollec koordinatoru), admin.
- Admin paneli (elanlar, materiallar, tədbirlər, formlar, əməkdaşlar, FAQ, görünüş, istifadəçilər, jurnal, bələdçi) saxlanıldı; ixtisas/qrup auditoriyası formlardan və materiallardan çıxarıldı.
- Mətnlər, SEO, sayt konfiqurasiyası, FAQ, nümunə məzmun, README DostEdu-ya uyğunlaşdırıldı.
- Yeni miqrasiya: `supabase/migrations/20261204000001_dostedu_pivot.sql` (işə salınmalıdır).

## Qalır
1. Miqrasiyanı Supabase-də işə salmaq və yoxlamaq (bu mühitdə PostgreSQL yox idi, test edilməyib).
2. `npm install` + `npm test` + `vite build` (bu mühitdə paketlər yüklənmədi, testlər işlədilməyib).
3. Yeni bölmələr: İştirakçılar, Layihələr, Mədəniyyət və dostluq, Nailiyyətlər, iştirakçılar arası mesajlar, çoxdillilik AZ/KZ/EN.
4. `profiles.specialty/group_name`, `groups`, `specialties` DB obyektləri formalar/materiallar FK-ları səbəbindən bazada qalır (interfeysdə işlənmir); gələcəkdə ayrıca miqrasiya ilə təmizlənə bilər.
