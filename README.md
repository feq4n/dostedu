# DostEdu

Azərbaycan Dövlət Pedaqoji Kolleci və J.K. Bukenov adına Qaraqanda kollecinin ortaq rəqəmsal əməkdaşlıq platforması (React + Vite + Supabase + Vercel).

## İşə salma
```bash
npm ci
cp .env.example .env
npm run dev
npm test
```

## Supabase (boş layihə üçün)
`supabase/migrations/` fayllarını ad sırası ilə işə salın.

Lokal RLS testi (PostgreSQL superuser ilə): `bash supabase/tests/run-local-pg.sh`

## Plan (konsepsiya sənədinə görə)
İlk 6 bölmə:
- [x] Ana səhifə
- [x] Haqqımızda
- [x] Xəbərlər və tədbirlər
- [x] Layihələr və müsabiqələr
- [x] Elektron resurslar
- [x] İştirakçı profilləri

Sonrakı mərhələ: mesajlaşma, dost tapmaq, canlı görüşlər, rəqəmsal sertifikatlar.
