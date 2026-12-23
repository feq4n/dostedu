import { tl } from '@/lib/adminLabels';
import { L } from '@/lib/lang';
import { TEXT_BY_KEY } from '@/config/texts';
import { CONFIG_KEYS, HOME_SECTION_LABELS, SOCIAL_PLATFORMS, TEMPLATE_BY_KEY, TOKENS, configToRows, type ConfigKey, type SiteConfig } from '@/lib/siteConfig';
import { formatDateTime } from '@/utils/format';

/** İki konfiqurasiya arasındakı bir fərq: “Elan zolağı: aktiv → söndürülüb”. */
export interface DiffItem { key: ConfigKey; label: string; from: string; to: string }

const TOKEN_LABEL = new Map<string, string>(TOKENS.map((t) => [t.key, t.label]));

const THEME_LABELS: Record<string, string> = {
  get applyToPanel() { return L('Rənglər kabinet və panelə də tətbiq olunsun', 'Түстер кабинет пен панельге де қолданылсын', 'Apply colors to account and admin panel too'); }, get fontSans() { return L('Əsas şrift', 'Негізгі қаріп', 'Body font'); }, get fontDisplay() { return L('Başlıq şrifti', 'Тақырып қарпі', 'Heading font'); }, get fontScale() { return L('Şrift ölçüsü (%)', 'Қаріп өлшемі (%)', 'Font size (%)'); },
  get radius() { return L('Künc yuvarlaqlığı', 'Бұрыш дөңгелектігі', 'Corner radius'); }, get shadow() { return L('Kölgə', 'Көлеңке', 'Shadow'); }, get containerWidth() { return L('Məzmun eni (px)', 'Мазмұн ені (px)', 'Content width (px)'); }, get animations() { return L('Animasiyalar', 'Анимациялар', 'Animations'); }, get heroPattern() { return L('Ana səhifə naxışı', 'Басты бет өрнегі', 'Home page pattern'); }, get defaultMode() { return L('Standart rejim', 'Әдепкі режим', 'Default mode'); },
};
const FEATURE_LABELS: Record<string, string> = {
  get registration() { return L('Qeydiyyat', 'Тіркелу', 'Registration'); }, get chatWidget() { return L('Söhbət çatı', 'Сөйлесу чаты', 'Chat'); }, get themeToggle() { return L('Tema düyməsi', 'Тақырып түймесі', 'Theme button'); }, get installPrompt() { return L('Quraşdırma təklifi', 'Орнату ұсынысы', 'Install prompt'); }, get topStrip() { return L('Üst zolaq', 'Жоғарғы жолақ', 'Top strip'); },
  get stickyHeader() { return L('Sabit başlıq', 'Бекітілген тақырып', 'Sticky header'); }, get footerInstitutionCard() { return L('Footer qurum kartı', 'Footer ұйым картасы', 'Footer institution card'); },
};
const BANNER_LABELS: Record<string, string> = { get enabled() { return L('Elan zolağı', 'Хабарландыру жолағы', 'Announcement banner'); }, get text() { return L('Elan zolağı: mətn', 'Хабарландыру жолағы: мәтін', 'Announcement banner: text'); }, get url() { return L('Elan zolağı: keçid', 'Хабарландыру жолағы: сілтеме', 'Announcement banner: link'); }, get tone() { return L('Elan zolağı: rəng', 'Хабарландыру жолағы: түс', 'Announcement banner: color'); }, get startsAt() { return L('Elan zolağı: başlama vaxtı', 'Хабарландыру жолағы: басталу уақыты', 'Announcement banner: start time'); }, get endsAt() { return L('Elan zolağı: bitmə vaxtı', 'Хабарландыру жолағы: аяқталу уақыты', 'Announcement banner: end time'); } };
const MAINT_LABELS: Record<string, string> = { get enabled() { return L('Texniki iş rejimi', 'Техникалық қызмет режимі', 'Maintenance mode'); }, get title() { return L('Texniki iş: başlıq', 'Техникалық қызмет: тақырып', 'Maintenance: title'); }, get message() { return L('Texniki iş: mətn', 'Техникалық қызмет: мәтін', 'Maintenance: text'); } };
const BRANDING_LABELS: Record<string, string> = { get logoUrl() { return L('Loqo', 'Логотип', 'Logo'); }, faviconUrl: 'Favicon', get orgName() { return L('Qurumun adı', 'Ұйым атауы', 'Organization name'); }, get topStripText() { return L('Üst zolağın mətni', 'Жоғарғы жолақ мәтіні', 'Top strip text'); }, get showSiteName() { return L('Sayt adı görünsün', 'Сайт атауы көрсетілсін', 'Show site name'); }, get logoShape() { return L('Loqo forması', 'Логотип пішіні', 'Logo shape'); } };
const HOME_LABELS: Record<string, string> = {
  get showInstitutionChip() { return L('Qurum nişanı', 'Ұйым белгісі', 'Institution badge'); }, get showTodayPanel() { return L('“Bu gün” paneli', '«Бүгін» панелі', '“Today” panel'); }, get showStats() { return L('Statistika', 'Статистика', 'Statistics'); },
  get 'counts.announcements'() { return L('Elan sayı', 'Хабарландыру саны', 'Number of announcements'); }, get 'counts.materials'() { return L('Material sayı', 'Материал саны', 'Number of materials'); }, get 'counts.events'() { return L('Tədbir sayı', 'Іс-шара саны', 'Number of events'); },
  get 'hero.mode'() { return L('Ana səhifə fonu: növ', 'Басты бет фоны: түрі', 'Home background: type'); }, get 'hero.imageUrl'() { return L('Ana səhifə fonu: şəkil', 'Басты бет фоны: сурет', 'Home background: image'); }, get 'hero.from'() { return L('Ana səhifə fonu: ilk rəng', 'Басты бет фоны: бірінші түс', 'Home background: first color'); }, get 'hero.to'() { return L('Ana səhifə fonu: son rəng', 'Басты бет фоны: соңғы түс', 'Home background: last color'); }, get 'hero.angle'() { return L('Ana səhifə fonu: bucaq', 'Басты бет фоны: бұрыш', 'Home background: angle'); }, get 'hero.overlay'() { return L('Ana səhifə fonu: qaranlıq qat', 'Басты бет фоны: күңгірт қабат', 'Home background: overlay'); },
};
const AUTH_LABELS: Record<string, string> = { get allowedDomains() { return L('İcazəli e-poçt domenləri', 'Рұқсат етілген эл. пошта домендері', 'Allowed email domains'); } };
const AI_LABELS: Record<string, string> = { get name() { return L('AI adı', 'AI атауы', 'AI name'); }, get greeting() { return L('AI salamlama', 'AI сәлемдесуі', 'AI greeting'); }, get samples() { return L('AI nümunə suallar', 'AI үлгі сұрақтары', 'AI sample questions'); }, get tone() { return L('AI tonu', 'AI стилі', 'AI tone'); } };
const SEO_LABELS: Record<string, string> = { get ogImageUrl() { return L('Paylaşım şəkli (og-image)', 'Бөлісу суреті (og-image)', 'Share image (og-image)'); } };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

/** Dəyəri qısa, oxunaqlı mətnə çevirir (boş = “standart”, mənfi/müsbət = “söndürülüb/aktiv”). */
export function fmtValue(v: unknown): string {
  if (v === undefined || v === null || v === '') return L('standart', 'әдепкі', 'default');
  if (typeof v === 'boolean') return v ? L('aktiv', 'қосулы', 'on') : L('söndürülüb', 'өшірулі', 'off');
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') {
    if (ISO_RE.test(v)) return formatDateTime(v) || v;
    return v.length > 80 ? `${v.slice(0, 77)}…` : v;
  }
  return JSON.stringify(v).slice(0, 80);
}

function leafLabel(key: ConfigKey, path: string[]): string {
  const rest = path.slice(1);
  const dotted = rest.join('.');
  switch (key) {
    case 'theme': {
      if (rest[0] === 'light' || rest[0] === 'dark') return `${rest[0] === 'light' ? L('Rəng (açıq rejim)', 'Түс (ашық режим)', 'Color (light mode)') : L('Rəng (tünd rejim)', 'Түс (қараңғы режим)', 'Color (dark mode)')}: ${tl(TOKEN_LABEL.get(rest[1]) ?? rest[1])}`;
      return THEME_LABELS[dotted] ?? dotted;
    }
    case 'texts': return L(`Mətn: ${tl(TEXT_BY_KEY.get(rest[0])?.label ?? rest[0])}`, `Мәтін: ${tl(TEXT_BY_KEY.get(rest[0])?.label ?? rest[0])}`, `Text: ${tl(TEXT_BY_KEY.get(rest[0])?.label ?? rest[0])}`);
    case 'templates': { const t = TEMPLATE_BY_KEY.get(rest[0]); return t ? L(`Bildiriş şablonu: ${tl(t.group)} / ${tl(t.label)}`, `Хабарландыру үлгісі: ${tl(t.group)} / ${tl(t.label)}`, `Notification template: ${tl(t.group)} / ${tl(t.label)}`) : L(`Bildiriş şablonu: ${rest[0]}`, `Хабарландыру үлгісі: ${rest[0]}`, `Notification template: ${rest[0]}`); }
    case 'features':
      if (rest[0] === 'banner') return BANNER_LABELS[rest[1]] ?? dotted;
      if (rest[0] === 'maintenance') return MAINT_LABELS[rest[1]] ?? dotted;
      return FEATURE_LABELS[dotted] ?? dotted;
    case 'branding': return BRANDING_LABELS[dotted] ?? dotted;
    case 'home': return HOME_LABELS[dotted] ?? dotted;
    case 'auth': return AUTH_LABELS[dotted] ?? dotted;
    case 'ai': return AI_LABELS[dotted] ?? dotted;
    case 'seo': return rest[0] === 'pages' ? `SEO (${rest[1]}): ${rest[2]}` : SEO_LABELS[dotted] ?? dotted;
    case 'categories': return `${rest[0] === 'announcements' ? L('Kateqoriya (elan)', 'Санат (хабарландыру)', 'Category (announcement)') : L('Kateqoriya (tədbir)', 'Санат (іс-шара)', 'Category (event)')} ${rest[1]}: ${rest[2] === 'tone' ? L('rəng', 'түс', 'color') : L('ad', 'атауы', 'name')}`;
    default: return dotted || CONFIG_KEY_LABELS_FALLBACK[key];
  }
}
const CONFIG_KEY_LABELS_FALLBACK: Record<ConfigKey, string> = {
  get theme() { return L('Rənglər', 'Түстер', 'Colors'); }, get texts() { return L('Mətnlər', 'Мәтіндер', 'Texts'); }, get nav() { return L('Menyu', 'Мәзір', 'Menu'); }, get home() { return L('Ana səhifə', 'Басты бет', 'Home page'); }, get features() { return L('Funksiyalar', 'Функциялар', 'Features'); }, get branding() { return L('Brend', 'Бренд', 'Brand'); }, get custom_css() { return L('Xüsusi CSS', 'Арнайы CSS', 'Custom CSS'); },
  seo: 'SEO', get categories() { return L('Kateqoriyalar', 'Санаттар', 'Categories'); }, get auth() { return L('Qeydiyyat qaydaları', 'Тіркелу ережелері', 'Registration rules'); }, ai: 'DostEdu AI', get templates() { return L('Bildiriş şablonları', 'Хабарландыру үлгілері', 'Notification templates'); },
};

/** Siyahı elementinin adı (menyu, sürətli keçid, sosial şəbəkə, ana səhifə bölməsi). */
function itemName(key: ConfigKey, item: Record<string, unknown>): string {
  const id = String(item.id ?? '');
  if (key === 'home' && id in HOME_SECTION_LABELS) return HOME_SECTION_LABELS[id as keyof typeof HOME_SECTION_LABELS];
  if (key === 'features' && typeof item.text === 'string') return item.text.slice(0, 40) || id;
  if (key === 'branding' && typeof item.platform === 'string') return SOCIAL_PLATFORMS[item.platform as keyof typeof SOCIAL_PLATFORMS] ?? item.platform;
  return String(item.label ?? item.title ?? id);
}
const listTitle = (key: ConfigKey, path: string[]): string => {
  const p = path.slice(1).join('.');
  if (key === 'nav') return L('Menyu', 'Мәзір', 'Menu');
  if (key === 'home') return p === 'sections' ? L('Ana səhifə bölməsi', 'Басты бет бөлімі', 'Home section') : L('Sürətli keçid', 'Жылдам сілтеме', 'Quick link');
  if (key === 'branding') return L('Sosial şəbəkə', 'Әлеуметтік желі', 'Social network');
  if (key === 'features') return L('Planlanmış zolaq', 'Жоспарланған жолақ', 'Scheduled banner');
  return p;
};
const FIELD_LABELS: Record<string, string> = { get enabled() { return L('aktiv', 'қосулы', 'on'); }, get tone() { return L('rəng', 'түс', 'color'); }, get startsAt() { return L('başlama vaxtı', 'басталу уақыты', 'start time'); }, get endsAt() { return L('bitmə vaxtı', 'аяқталу уақыты', 'end time'); }, get label() { return L('ad', 'атауы', 'name'); }, get title() { return L('başlıq', 'тақырып', 'title'); }, get text() { return L('mətn', 'мәтін', 'text'); }, get to() { return L('keçid', 'сілтеме', 'link'); }, get visible() { return L('görünür', 'көрінеді', 'visible'); }, get icon() { return L('ikon', 'белгіше', 'icon'); }, get url() { return L('keçid', 'сілтеме', 'link'); }, get platform() { return L('şəbəkə', 'желі', 'network'); }, get start() { return L('başlama', 'басталуы', 'start'); }, get end() { return L('bitmə', 'аяқталуы', 'end'); } };

function walk(key: ConfigKey, a: unknown, b: unknown, path: string[], out: DiffItem[]): void {
  if (sameJson(a, b)) return;

  if (Array.isArray(a) || Array.isArray(b)) {
    const A = Array.isArray(a) ? a : [], B = Array.isArray(b) ? b : [];
    const byId = [...A, ...B].every((x) => isObj(x) && typeof x.id === 'string');
    if (byId && (A.length || B.length)) {
      const ma = new Map((A as Record<string, unknown>[]).map((x) => [x.id as string, x]));
      const mb = new Map((B as Record<string, unknown>[]).map((x) => [x.id as string, x]));
      const title = listTitle(key, path);
      for (const [id, x] of mb) if (!ma.has(id)) out.push({ key, label: `${title}: ${itemName(key, x)}`, from: '—', to: L('əlavə olundu', 'қосылды', 'added') });
      for (const [id, x] of ma) if (!mb.has(id)) out.push({ key, label: `${title}: ${itemName(key, x)}`, from: L('var idi', 'бар еді', 'existed'), to: L('silindi', 'жойылды', 'removed') });
      for (const [id, x] of mb) {
        const o = ma.get(id);
        if (!o) continue;
        for (const f of new Set([...Object.keys(o), ...Object.keys(x)])) {
          if (f === 'id' || sameJson(o[f], x[f])) continue;
          out.push({ key, label: `${title} “${itemName(key, x)}”: ${FIELD_LABELS[f] ?? f}`, from: fmtValue(o[f]), to: fmtValue(x[f]) });
        }
      }
      const common = (list: Record<string, unknown>[], other: Map<string, unknown>) => list.map((x) => x.id as string).filter((id) => other.has(id));
      if (!sameJson(common(A as Record<string, unknown>[], mb), common(B as Record<string, unknown>[], ma))) out.push({ key, label: L(`${title}: sıra`, `${title}: реті`, `${title}: order`), from: L('əvvəlki', 'бұрынғы', 'previous'), to: L('dəyişdi', 'өзгерді', 'changed') });
      return;
    }
    // sadə siyahı (domenlər, nümunə suallar) və ya zəng cədvəli
    const sa = A.map((x) => (isObj(x) ? JSON.stringify(x) : String(x))), sb = B.map((x) => (isObj(x) ? JSON.stringify(x) : String(x)));
    const added = sb.filter((x) => !sa.includes(x)), removed = sa.filter((x) => !sb.includes(x));
    const label = leafLabel(key, path);
    if (added.length || removed.length) out.push({ key, label, from: removed.length ? L(`çıxarıldı: ${removed.join(', ')}`, `алынды: ${removed.join(', ')}`, `removed: ${removed.join(', ')}`) : '—', to: added.length ? L(`əlavə olundu: ${added.join(', ')}`, `қосылды: ${added.join(', ')}`, `added: ${added.join(', ')}`) : '—' });
    else out.push({ key, label: L(`${label}: sıra`, `${label}: реті`, `${label}: order`), from: L('əvvəlki', 'бұрынғы', 'previous'), to: L('dəyişdi', 'өзгерді', 'changed') });
    return;
  }

  if (isObj(a) || isObj(b)) {
    const oa = isObj(a) ? a : {}, ob = isObj(b) ? b : {};
    for (const k of new Set([...Object.keys(oa), ...Object.keys(ob)])) walk(key, oa[k], ob[k], [...path, k], out);
    return;
  }
  out.push({ key, label: leafLabel(key, path), from: fmtValue(a), to: fmtValue(b) });
}

/** `before` → `after`: hansı tənzimləmələr dəyişib (bölmə sırası ilə). */
export function diffConfig(before: SiteConfig, after: SiteConfig): DiffItem[] {
  const ra = configToRows(before), rb = configToRows(after);
  const out: DiffItem[] = [];
  for (const key of CONFIG_KEYS) {
    if (sameJson(ra[key], rb[key])) continue;
    if (key === 'custom_css') { out.push({ key, label: L('Xüsusi CSS', 'Арнайы CSS', 'Custom CSS'), from: L(`${before.css.length} simvol`, `${before.css.length} таңба`, `${before.css.length} characters`), to: L(`${after.css.length} simvol`, `${after.css.length} таңба`, `${after.css.length} characters`) }); continue; }
    if (key === 'nav') { walk(key, (ra.nav as { items: unknown }).items, (rb.nav as { items: unknown }).items, [key], out); continue; }
    walk(key, ra[key], rb[key], [key], out);
  }
  return out;
}
