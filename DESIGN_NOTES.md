# DostEdu Design Notes

Sosial İş (`src/index.css`, `DESIGN_NOTES.md`) ilə eyni dizayn sistemi.

- Tokenlər: `--field`, `--placeholder`, `--overlay`, `--brand-dark`, `--accent`, `--warn-line`, `--danger-soft`, `--success`, `--shadow-lg` (açıq, tünd, `.studio`). Tünd rejim ayrıca səth pilləsidir (bg < surface < surface-2).
- Panel (`.studio`): Sosial İş ilə eyni rənglər (#14754c açıq, #3ecf8e tünd), üzən dock (mobil 4, geniş ekran 6 element + Menyu), nazik üst zolaq (breadcrumb, tema, "Sayta qayıt").
- Ümumi sayt: skip-link, şəffaf (blur) başlıq, tam eni brand-dark qurum zolağı, 4px brand xətli footer (loqo, bölmələr, kolleclər), hero chip, sürətli keçid kartları, loqo işarəsi (iki kəsişən dairə).
- Tema: Açıq / Tünd / Sistem; səhifə açılarkən işıq/tünd yanıb-sönməsin deyə `<head>`-də ilkin skript; `theme-color` avtomatik yenilənir.
- Skeleton (`.skeleton`) sinfi hazırdır, Supabase yükləmə vəziyyətləri üçün.
- Düzəlişlər: `<select>` seçimlərində artıq vergül, qeydiyyatdan sonra `friends` yoxluğundan səhifənin qırılması, formadan gələn əlavə sahələrin (`role` və s.) qəbulu.
- Supabase, marşrutlama, rollar və məlumat məntiqi dəyişməyib.
