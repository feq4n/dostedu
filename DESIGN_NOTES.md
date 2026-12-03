# DostEdu Design Notes

Sosial İş (`src/index.css`, `DESIGN_NOTES.md`) ilə eyni dizayn sistemi.

- Tokenlər: `--field`, `--placeholder`, `--overlay`, `--brand-dark`, `--accent`, `--warn-line`, `--danger-soft`, `--success`, `--shadow-lg` (açıq, tünd, `.studio`). Tünd rejim ayrıca səth pilləsidir (bg < surface < surface-2).
- Panel (`.studio`): Sosial İş ilə eyni rənglər (#14754c açıq, #3ecf8e tünd), üzən dock (mobil 4, geniş ekran 6 element + Menyu), nazik üst zolaq (breadcrumb, tema, "Sayta qayıt").
- Ümumi sayt: skip-link, şəffaf (blur) başlıq, tam eni brand-dark qurum zolağı, 4px brand xətli footer (loqo, bölmələr, kolleclər), hero chip, sürətli keçid kartları, loqo işarəsi (iki kəsişən dairə).
- Tema: Açıq / Tünd / Sistem; səhifə açılarkən işıq/tünd yanıb-sönməsin deyə `<head>`-də ilkin skript; `theme-color` avtomatik yenilənir.
- Skeleton (`.skeleton`) sinfi hazırdır, Supabase yükləmə vəziyyətləri üçün.
- Düzəlişlər: `<select>` seçimlərində artıq vergül, qeydiyyatdan sonra `friends` yoxluğundan səhifənin qırılması, formadan gələn əlavə sahələrin (`role` və s.) qəbulu.
- Supabase qatı əlavə olundu (UI, marşrutlar, rollar dəyişməyib); yükləmə zamanı `.skeleton` göstərilir, xətalarda Azərbaycan dilində `toast`.

## UI/UX Pro Max təkmilləşdirmələri

Brauzerdə (Playwright) yoxlanıb: 29 funksional test və 7 səhifədə mobil/masaüstü audit.

- İkonlar: bütün Unicode simvolları (⌂ ▦ ✦ ✉ ☰ ★ ☺ ↗ ⏻ ☀ ☾ ◐ ✓ →) vahid SVG ikon dəsti ilə əvəz olundu (`ic()`).
- Panel dock: mobildə ikon + mətn etiketi (Panel, Tədbirlər, Layihələr, Mesajlar, Menyu), geniş ekranda aktiv element etiketli. Oxunmamış mesaj sayı `aria-label`-ə daxildir.
- Formalar: hər `label` öz sahəsinə bağlanır (əvvəl 6 səhifədə etiketsiz sahə var idi), `alert()` əvəzinə sətir daxili xəta (`role="alert"`, `aria-invalid`), yazanda təmizlənir, `autocomplete` əlavə edildi.
- Semantika: hər səhifədə bir `h1`, marşrut dəyişəndə `document.title` yenilənir və fokus `main`-ə keçir, aktiv keçidlərdə `aria-current`.
- Fokus və sürüşmə: əməliyyatdan sonra fokus eyni düyməyə qayıdır, səhifə yuxarı atılmır (əvvəl hər kliksiz yenidən çəkmə yuxarı sıçradırdı). Toast mətni ekran oxuyucuya `aria-live` ilə çatır.
- Menyu: kənara klik və Escape ilə bağlanır, `aria-expanded`/`aria-controls`.
- Boş vəziyyət: tədbir və iştirakçı axtarışında nəticə yoxdursa mesaj göstərilir.
- Toxunma: mobildə bütün düymələr 44px və yuxarı (audit: 0 kiçik hədəf).
- Hero: yan boşluq xətası düzəldildi (mətn kənara yapışırdı), kəsişən dairələr illüstrasiyası (AZ, KZ), girişdən sonra "Panelə keç" düyməsi.
- Başlıq naviqasiyası: son 3 keçid kəsilirdi; başlıqda qısa etiketlər (tam ad `title`-dadır), başlıq eni 1200px.
- "Tezliklə" bölməsində tədbir siyahısının HTML-i qırılırdı (`evList(0,3)`), düzəldildi.
- `favicon.svg` yox idi (404), əlavə edildi. `noscript` mesajı əlavə edildi.
- Hərəkət: `prefers-reduced-motion` skeleton və kart keçidlərini də söndürür.
- Dəyişməyənlər: `db` obyekti, `seed()`, localStorage məntiqi, rollar, marşrutlar.

## RTF konsepsiyasına uyğunlaşdırma

- Yeni bölmə: "Mədəniyyət və dostluq" (#culture), naviqasiya və footer-ə əlavə olundu.
- Layihələr: iştirakçı layihə təklif edir (koordinator təsdiqinədək gizli), "Qoşul/Çıx", iştirakçı sayı; koordinator "İdarəetmə → Layihələr"də təsdiq/rədd edir.
- Haqqımızda: 5 icra mərhələsi, idarəetmə qaydaları (birgə idarəetmə, məlumatların qorunması, kontentə nəzarət).
- Tədbirlər: profil maraqlarına uyğun tədbirdə "Maraqlarınıza uyğun" nişanı.
- İdarəetmə: tədbir iştirak statistikasını CSV kimi yükləmə (kolleclər üzrə).
