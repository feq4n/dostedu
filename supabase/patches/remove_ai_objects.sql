-- DostEdu AI silindikdən sonra bazada qalan obyektlər. AVTOMATİK TƏTBİQ OLUNMUR.
-- Geri qaytarılmır: material_chunks cədvəlindəki çıxarılmış mətnlər silinir (materialların özünə toxunmur).
-- Supabase SQL Editor-da əl ilə işlədin.
drop function if exists public.search_material_chunks(text, integer);
drop table if exists public.material_chunks cascade;
