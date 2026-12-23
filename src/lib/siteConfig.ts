import { L } from '@/lib/lang';
import { tl } from '@/lib/adminLabels';
import { isHex, normalizeHex } from '@/lib/color';
import { TEXT_BY_KEY } from '@/config/texts';
import type { AnnouncementCategory, EventCategory } from '@/types';

/**
 * Admin tərəfindən idarə olunan sayt tənzimləmələrinin tipləri, standart dəyərləri və normallaşdırılması.
 * Saxlanılan və ya idxal olunan HƏR dəyər `normalizeConfig`-dən keçir: yalnız tanınan açarlar, hex rənglər, icazəli şriftlər,
 * təhlükəsiz keçidlər və məhdud uzunluqlar qalır. Beləliklə bazaya səhv/zərərli dəyər düşsə belə sayt sınmır.
 */

/* ------------------------------ Rəng tokenləri ------------------------------ */

export const TOKENS = [
  { key: 'bg', label: 'Səhifə fonu', group: 'Fon və mətn' },
  { key: 'surface', label: 'Kart / panel fonu', group: 'Fon və mətn' },
  { key: 'surface-2', label: 'İkinci səth (hover, cədvəl başlığı)', group: 'Fon və mətn' },
  { key: 'ink', label: 'Əsas mətn', group: 'Fon və mətn' },
  { key: 'muted', label: 'İkinci dərəcəli mətn', group: 'Fon və mətn' },
  { key: 'line', label: 'Ayırıcı xətlər', group: 'Fon və mətn' },
  { key: 'field', label: 'Sahə (input) fonu', group: 'Fon və mətn' },
  { key: 'field-line', label: 'Sahə (input) haşiyəsi', group: 'Fon və mətn' },
  { key: 'placeholder', label: 'Sahə izahı (placeholder)', group: 'Fon və mətn' },
  { key: 'brand', label: 'Əsas rəng (düymələr, keçidlər)', group: 'Əsas rəng' },
  { key: 'brand-dark', label: 'Əsas rəng: tünd (hover)', group: 'Əsas rəng' },
  { key: 'brand-ink', label: 'Əsas rəngin üstündə mətn', group: 'Əsas rəng' },
  { key: 'brand-soft', label: 'Əsas rəng: açıq fon', group: 'Əsas rəng' },
  { key: 'accent', label: 'Vurğu rəngi', group: 'Vurğu' },
  { key: 'accent-soft', label: 'Vurğu: açıq fon', group: 'Vurğu' },
  { key: 'accent-ink', label: 'Vurğu: mətn', group: 'Vurğu' },
  { key: 'warn', label: 'Xəbərdarlıq (vacib elan)', group: 'Statuslar' },
  { key: 'warn-soft', label: 'Xəbərdarlıq: fon', group: 'Statuslar' },
  { key: 'warn-line', label: 'Xəbərdarlıq: haşiyə', group: 'Statuslar' },
  { key: 'danger', label: 'Xəta / silmə', group: 'Statuslar' },
  { key: 'danger-soft', label: 'Xəta: fon', group: 'Statuslar' },
  { key: 'danger-ink', label: 'Xəta düyməsinin mətni', group: 'Statuslar' },
  { key: 'success', label: 'Uğur', group: 'Statuslar' },
  { key: 'success-soft', label: 'Uğur: fon', group: 'Statuslar' },
] as const;

export type TokenKey = (typeof TOKENS)[number]['key'];
export const TOKEN_KEYS: readonly TokenKey[] = TOKENS.map((x) => x.key);
export const TOKEN_GROUPS: string[] = [...new Set(TOKENS.map((x) => x.group))];
export type TokenMap = Partial<Record<TokenKey, string>>;

/** src/index.css-dəki standart dəyərlərlə eyni olmalıdır (testlə yoxlanılır). */
export const DEFAULT_LIGHT: Record<TokenKey, string> = {
  bg: '#ffffff', surface: '#ffffff', 'surface-2': '#f7f9f7', ink: '#202923', muted: '#55645a', line: '#e1e8e3',
  field: '#ffffff', 'field-line': '#8a978f', placeholder: '#66736b',
  brand: '#087a50', 'brand-dark': '#075c40', 'brand-ink': '#ffffff', 'brand-soft': '#e8f5ee',
  accent: '#0a7f55', 'accent-soft': '#e1f4ea', 'accent-ink': '#0a4a32',
  warn: '#92520a', 'warn-soft': '#fdf1dc', 'warn-line': '#e8c58a',
  danger: '#b3261e', 'danger-soft': '#fbe4e2', 'danger-ink': '#ffffff',
  success: '#087a50', 'success-soft': '#e8f5ee',
};
export const DEFAULT_DARK: Record<TokenKey, string> = {
  bg: '#0f1311', surface: '#171c19', 'surface-2': '#1e2521', ink: '#e6ebe8', muted: '#a2aea7', line: '#29322d',
  field: '#131815', 'field-line': '#3a4640', placeholder: '#7c8981',
  brand: '#4ec99a', 'brand-dark': '#3aa97c', 'brand-ink': '#062a1c', 'brand-soft': '#1a2c24',
  accent: '#7fd6ab', 'accent-soft': '#1c2f26', 'accent-ink': '#062a1c',
  warn: '#f5b45a', 'warn-soft': '#2e2412', 'warn-line': '#6b4d1c',
  danger: '#ff9d95', 'danger-soft': '#35201f', 'danger-ink': '#3a0f0c',
  success: '#7fd6ab', 'success-soft': '#1a2e24',
};

/* ------------------------------ Şriftlər ------------------------------ */

export interface FontDef { label: string; stack: string; wght?: string; kind: 'sans' | 'serif' | 'system' }
/** Yalnız bu siyahıdakı şriftlər seçilə bilər (Google Fonts; CSP yalnız fonts.googleapis.com / fonts.gstatic.com-a icazə verir). */
export const FONTS: Record<string, FontDef> = {
  Inter: { label: 'Inter', stack: '"Inter", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  Roboto: { label: 'Roboto', stack: '"Roboto", ui-sans-serif, system-ui, sans-serif', wght: '400;500;700', kind: 'sans' },
  'Open Sans': { label: 'Open Sans', stack: '"Open Sans", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  Nunito: { label: 'Nunito', stack: '"Nunito", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  Poppins: { label: 'Poppins', stack: '"Poppins", ui-sans-serif, system-ui, sans-serif', wght: '400;500;600;700;800', kind: 'sans' },
  Montserrat: { label: 'Montserrat', stack: '"Montserrat", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  'DM Sans': { label: 'DM Sans', stack: '"DM Sans", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  'Source Sans 3': { label: 'Source Sans 3', stack: '"Source Sans 3", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  Lato: { label: 'Lato', stack: '"Lato", ui-sans-serif, system-ui, sans-serif', wght: '400;700;900', kind: 'sans' },
  Raleway: { label: 'Raleway', stack: '"Raleway", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  'Space Grotesk': { label: 'Space Grotesk', stack: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif', wght: '400..700', kind: 'sans' },
  Rubik: { label: 'Rubik', stack: '"Rubik", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  'Noto Sans': { label: 'Noto Sans', stack: '"Noto Sans", ui-sans-serif, system-ui, sans-serif', wght: '400..800', kind: 'sans' },
  'PT Sans': { label: 'PT Sans', stack: '"PT Sans", ui-sans-serif, system-ui, sans-serif', wght: '400;700', kind: 'sans' },
  'Playfair Display': { label: 'Playfair Display (serif)', stack: '"Playfair Display", ui-serif, Georgia, serif', wght: '400..800', kind: 'serif' },
  Lora: { label: 'Lora (serif)', stack: '"Lora", ui-serif, Georgia, serif', wght: '400..700', kind: 'serif' },
  system: { label: 'Sistem şrifti (sürətli, yükləmə yoxdur)', stack: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', kind: 'system' },
};
export const FONT_KEYS = Object.keys(FONTS);

export const fontHref = (key: string): string | null => {
  const f = FONTS[key];
  if (!f || !f.wght) return null;
  return `https://fonts.googleapis.com/css2?family=${key.replace(/ /g, '+')}:wght@${f.wght}&display=swap`;
};

/* ------------------------------ Tip və standartlar ------------------------------ */

export type RadiusKey = 'sharp' | 'default' | 'soft' | 'round';
export type ShadowKey = 'none' | 'soft' | 'default' | 'strong';
export type ModeKey = 'system' | 'light' | 'dark';
export const RADIUS_OPTIONS: { value: RadiusKey; label: string }[] = [
  { value: 'sharp', label: 'Düzbucaq (az yumrulaşma)' }, { value: 'default', label: 'Standart' },
  { value: 'soft', label: 'Yumşaq' }, { value: 'round', label: 'Çox yumrulaşmış' },
];
export const SHADOW_OPTIONS: { value: ShadowKey; label: string }[] = [
  { value: 'none', label: 'Kölgəsiz (yastı)' }, { value: 'soft', label: 'Yüngül' }, { value: 'default', label: 'Standart' }, { value: 'strong', label: 'Güclü' },
];
export const MODE_OPTIONS: { value: ModeKey; label: string }[] = [
  { value: 'system', label: 'Cihazın seçiminə uyğun' }, { value: 'light', label: 'Həmişə açıq (ilk ziyarətdə)' }, { value: 'dark', label: 'Həmişə tünd (ilk ziyarətdə)' },
];

export interface ThemeConfig {
  light: TokenMap;
  dark: TokenMap;
  /** Rənglər və forma kabinet/admin panelinə də tətbiq olunsun. */
  applyToPanel: boolean;
  /** FONTS açarı; '' = standart (Manrope). */
  fontSans: string;
  /** FONTS açarı; '' = standart (Bricolage Grotesque). */
  fontDisplay: string;
  /** Əsas şrift ölçüsü, faiz (85–130). */
  fontScale: number;
  radius: RadiusKey;
  shadow: ShadowKey;
  /** Məzmun eni, px (960–1920); standart 1280. */
  containerWidth: number;
  animations: boolean;
  heroPattern: boolean;
  defaultMode: ModeKey;
}
export const DEFAULT_CONTAINER = 1280;
export const DEFAULT_THEME: ThemeConfig = {
  light: {}, dark: {}, applyToPanel: true, fontSans: '', fontDisplay: '', fontScale: 100, radius: 'default', shadow: 'default',
  containerWidth: DEFAULT_CONTAINER, animations: true, heroPattern: true, defaultMode: 'system',
};

export interface NavItem { id: string; label: string; to: string; visible: boolean }
export const DEFAULT_NAV: NavItem[] = [
  { id: 'home', label: 'Ana səhifə', to: '/', visible: true },
  { id: 'announcements', label: 'Elanlar', to: '/announcements', visible: true },
  { id: 'materials', label: 'Materiallar', to: '/materials', visible: true },
  { id: 'events', label: 'Tədbirlər', to: '/events', visible: true },
  { id: 'projects', label: 'Layihələr', to: '/projects', visible: true },
  { id: 'culture', label: 'Mədəniyyət', to: '/culture', visible: true },
  { id: 'achievements', label: 'Nailiyyətlər', to: '/achievements', visible: true },
  { id: 'meetings', label: 'Canlı görüşlər', to: '/meetings', visible: true },
  { id: 'about', label: 'Haqqımızda', to: '/about', visible: true },
  { id: 'staff', label: 'Əməkdaşlar', to: '/staff', visible: true },
  { id: 'contact', label: 'Əlaqə', to: '/contact', visible: true },
];

export const ICON_NAMES = [
  'CalendarDays', 'Megaphone', 'BookOpen', 'CalendarCheck', 'GraduationCap', 'Users', 'Mail', 'Phone', 'FileText', 'Star', 'Heart', 'Bell',
  'Info', 'Link', 'Globe', 'MapPin', 'Clock', 'Award', 'Bookmark', 'MessageCircle', 'ClipboardList', 'Briefcase', 'Lightbulb', 'Sparkles', 'Trophy',
] as const;
export type IconName = (typeof ICON_NAMES)[number];

export type HomeSectionId = 'hero' | 'quick' | 'colleges' | 'announcements' | 'materials' | 'events';
export const HOME_SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: 'Giriş bölməsi (başlıq, düymələr)', quick: 'Sürətli keçidlər', colleges: 'Kolleclər',
  announcements: 'Son elanlar', materials: 'Son materiallar', events: 'Yaxın tədbirlər',
};
export const HOME_SECTION_IDS = Object.keys(HOME_SECTION_LABELS) as HomeSectionId[];

export type HeroMode = 'default' | 'image' | 'gradient';
/** Ana səhifənin giriş bölməsinin fonu: standart, şəkil (üstündən tünd qat) və ya iki rəngli gradient. */
export interface HeroBgConfig { mode: HeroMode; imageUrl: string; from: string; to: string; angle: number; overlay: number }
export const DEFAULT_HERO: HeroBgConfig = { mode: 'default', imageUrl: '', from: '#087a50', to: '#0a4a32', angle: 135, overlay: 45 };

export interface QuickLink { id: string; title: string; text: string; to: string; icon: IconName }
export interface HomeConfig {
  sections: { id: HomeSectionId; visible: boolean }[];
  showInstitutionChip: boolean;
  showStats: boolean;
  quickLinks: QuickLink[];
  counts: { announcements: number; materials: number; events: number };
  hero: HeroBgConfig;
}
export const DEFAULT_QUICK_LINKS: QuickLink[] = [
  { id: 'q-about', to: '/about', title: 'Kolleclər', text: 'İki kollecin birgə platforması', icon: 'GraduationCap' },
  { id: 'q-announcements', to: '/announcements', title: 'Elanlar', text: 'Rəsmi elanlar və xəbərlər', icon: 'Megaphone' },
  { id: 'q-materials', to: '/materials', title: 'Materiallar', text: 'Tədris materialları və resurslar', icon: 'BookOpen' },
  { id: 'q-events', to: '/events', title: 'Tədbirlər', text: 'Yaxın tədbirlər və qeydiyyat', icon: 'CalendarCheck' },
  { id: 'q-projects', to: '/projects', title: 'Layihələr və Müsabiqələr', text: 'Birgə layihələr və müsabiqələr', icon: 'Trophy' },
  { id: 'q-people', to: '/about', title: 'İştirakçı Profilləri', text: 'Tələbə və müəllim profilləri', icon: 'Users' },
];
export const DEFAULT_HOME: HomeConfig = {
  sections: HOME_SECTION_IDS.map((id) => ({ id, visible: true })),
  showInstitutionChip: true, showStats: true,
  quickLinks: DEFAULT_QUICK_LINKS,
  counts: { announcements: 3, materials: 3, events: 3 },
  hero: DEFAULT_HERO,
};

export type BannerTone = 'brand' | 'warn' | 'danger';
/** startsAt / endsAt: ISO vaxt (UTC) və ya boş. Boş başlama = dərhal, boş bitmə = əl ilə söndürülənədək. */
export interface BannerConfig { enabled: boolean; text: string; url: string; tone: BannerTone; startsAt: string; endsAt: string }
/** Planlanmış zolaq (növbə): əsas zolaqdan sonra, sıra ilə yoxlanılır. */
export interface QueuedBanner extends BannerConfig { id: string }
export const BANNER_QUEUE_MAX = 10;
/** Zolaq indi görünməlidirmi: aktivdir, mətni var və cari vaxt [startsAt, endsAt) aralığındadır. */
export function isBannerLive(b: BannerConfig, now: number = Date.now()): boolean {
  if (!b.enabled || !b.text) return false;
  const s = b.startsAt ? Date.parse(b.startsAt) : NaN;
  const e = b.endsAt ? Date.parse(b.endsAt) : NaN;
  if (Number.isFinite(s) && now < s) return false;
  if (Number.isFinite(e) && now >= e) return false;
  return true;
}

/** İndi göstəriləcək zolaq: əsas zolaq, yoxsa növbədən vaxtı çatmış ilk zolaq; yoxdursa null. */
export function liveBanner(f: Pick<FeaturesConfig, 'banner' | 'bannerQueue'>, now: number = Date.now()): BannerConfig | null {
  return [f.banner, ...f.bannerQueue].find((b) => isBannerLive(b, now)) ?? null;
}
export interface MaintenanceConfig { enabled: boolean; title: string; message: string }
export const DEFAULT_MAINTENANCE: MaintenanceConfig = {
  enabled: false, title: 'Sayt texniki işlərə görə müvəqqəti bağlıdır',
  message: 'Tezliklə yenidən açılacaq. Anlayışınız üçün təşəkkür edirik.',
};
export interface FeaturesConfig {
  registration: boolean;
  chatWidget: boolean;
  themeToggle: boolean;
  installPrompt: boolean;
  topStrip: boolean;
  stickyHeader: boolean;
  footerInstitutionCard: boolean;
  banner: BannerConfig;
  /** Tarixlə planlanan əlavə zolaqlar: əsas zolaq görünmürsə, vaxtı çatmış ilk zolaq göstərilir. */
  bannerQueue: QueuedBanner[];
  /** Texniki iş rejimi: admin və redaktordan başqa ziyarətçilərə yalnız bu səhifə göstərilir. */
  maintenance: MaintenanceConfig;
}
export const DEFAULT_FEATURES: FeaturesConfig = {
  registration: true, chatWidget: true, themeToggle: true, installPrompt: true, topStrip: true, stickyHeader: true, footerInstitutionCard: true,
  banner: { enabled: false, text: '', url: '', tone: 'brand', startsAt: '', endsAt: '' },
  bannerQueue: [],
  maintenance: DEFAULT_MAINTENANCE,
};

export const SOCIAL_PLATFORMS = {
  instagram: 'Instagram', telegram: 'Telegram', youtube: 'YouTube', facebook: 'Facebook', tiktok: 'TikTok',
  linkedin: 'LinkedIn', x: 'X (Twitter)', whatsapp: 'WhatsApp', get website() { return L('Veb sayt', 'Веб-сайт', 'Website'); },
} as const;
export type SocialPlatform = keyof typeof SOCIAL_PLATFORMS;
export const SOCIAL_KEYS = Object.keys(SOCIAL_PLATFORMS) as SocialPlatform[];
export interface SocialLink { id: string; platform: SocialPlatform; url: string; visible: boolean }

export type LogoShape = 'round' | 'square' | 'none';
export interface BrandingConfig {
  /** Boş = standart DostEdu loqosu. Yalnız https:// ünvanı (şəkil Supabase Storage-dədir). */
  logoUrl: string;
  faviconUrl: string;
  /** Boş = “DostEdu”. */
  orgName: string;
  /** Boş = “{orgName} · DostEdu platforması”. */
  topStripText: string;
  showSiteName: boolean;
  logoShape: LogoShape;
  /** Footer və Əlaqə səhifəsində göstərilən sosial şəbəkə keçidləri (yalnız https://, ən çox 8). */
  social: SocialLink[];
}
export const DEFAULT_ORG_NAME = 'DostEdu';
export const DEFAULT_BRANDING: BrandingConfig = { logoUrl: '', faviconUrl: '', orgName: '', topStripText: '', showSiteName: true, logoShape: 'round', social: [] };

/* ------------------------------ SEO ------------------------------ */

/** SEO ayarı olan ictimai səhifələr (marşrut → açar). */
export const SEO_PAGES = [
  { id: 'home', path: '/', label: 'Ana səhifə' }, { id: 'announcements', path: '/announcements', label: 'Elanlar' },
  { id: 'materials', path: '/materials', label: 'Materiallar' },
  { id: 'projects', path: '/projects', label: 'Layihələr' },
  { id: 'culture', path: '/culture', label: 'Mədəniyyət və dostluq' },
  { id: 'achievements', path: '/achievements', label: 'Nailiyyətlər' },
  { id: 'meetings', path: '/meetings', label: 'Canlı görüşlər' },
  { id: 'events', path: '/events', label: 'Tədbirlər' }, { id: 'about', path: '/about', label: 'Haqqımızda' },
  { id: 'staff', path: '/staff', label: 'Əməkdaşlar' }, { id: 'contact', path: '/contact', label: 'Əlaqə' },
] as const;
export type SeoPageId = (typeof SEO_PAGES)[number]['id'];
export const SEO_PAGE_IDS: readonly SeoPageId[] = SEO_PAGES.map((x) => x.id);
export interface SeoPage { title: string; description: string; image: string }
export interface SeoConfig {
  /** Bütün səhifələr üçün standart paylaşım şəkli (og-image); boş = quraşdırma faylındakı şəkil. */
  ogImageUrl: string;
  pages: Partial<Record<SeoPageId, SeoPage>>;
}
export const DEFAULT_SEO: SeoConfig = { ogImageUrl: '', pages: {} };
export const SEO_TITLE_MAX = 70;
export const SEO_DESC_MAX = 200;

/* ------------------------------ Kateqoriyalar ------------------------------ */

export type CatTone = 'neutral' | 'brand' | 'accent' | 'warn' | 'danger' | 'success';
export const CAT_TONES: { value: CatTone; label: string }[] = [
  { value: 'brand', label: 'Əsas rəng' }, { value: 'accent', label: 'Vurğu' }, { value: 'neutral', label: 'Neytral' },
  { value: 'warn', label: 'Xəbərdarlıq (sarı)' }, { value: 'danger', label: 'Qırmızı' }, { value: 'success', label: 'Yaşıl' },
];
export interface CategoryDef { label: string; tone: CatTone }
/** Açarlar bazadakı CHECK məhdudiyyətinə bağlıdır və sabitdir; admin yalnız adı və rəngi dəyişir. */
export const ANNOUNCEMENT_CAT_KEYS: readonly AnnouncementCategory[] = ['umumi', 'tedris', 'imtahan', 'telebe-heyati', 'praktika'];
export const EVENT_CAT_KEYS: readonly EventCategory[] = ['seminar', 'konfrans', 'goenullu', 'tedris-xarici', 'praktika'];
export interface CategoriesConfig {
  announcements: Record<AnnouncementCategory, CategoryDef>;
  events: Record<EventCategory, CategoryDef>;
}
export const DEFAULT_CATEGORIES: CategoriesConfig = {
  announcements: {
    umumi: { label: 'Ümumi', tone: 'brand' }, tedris: { label: 'Tədris', tone: 'brand' }, imtahan: { label: 'İmtahan', tone: 'brand' },
    'telebe-heyati': { label: 'Tələbə həyatı', tone: 'brand' }, praktika: { label: 'Təcrübə', tone: 'brand' },
  },
  events: {
    seminar: { label: 'Seminar', tone: 'neutral' }, konfrans: { label: 'Konfrans', tone: 'neutral' }, goenullu: { label: 'Könüllülük', tone: 'neutral' },
    'tedris-xarici': { label: 'Tədrisdənkənar', tone: 'neutral' }, praktika: { label: 'Təcrübə', tone: 'neutral' },
  },
};

/* ------------------------------ Qeydiyyat qaydaları ------------------------------ */

export interface AuthConfig {
  /** Boş = məhdudiyyət yoxdur (və ya VITE_ALLOWED_EMAIL_DOMAINS env dəyəri). */
  allowedDomains: string[];
}
export const DEFAULT_AUTH: AuthConfig = { allowedDomains: [] };
export const DOMAIN_RE = /^(?=.{3,100}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/* ------------------------------ DostEdu AI ------------------------------ */

export type AiTone = 'default' | 'formal' | 'friendly' | 'brief';
export const AI_TONE_OPTIONS: { value: AiTone; label: string }[] = [
  { value: 'default', get label() { return L('Standart', 'Стандартты', 'Standard'); } }, { value: 'formal', get label() { return L('Rəsmi', 'Ресми', 'Formal'); } }, { value: 'friendly', get label() { return L('Səmimi', 'Достық', 'Friendly'); } }, { value: 'brief', get label() { return L('Qısa və konkret', 'Қысқа әрі нақты', 'Short and direct'); } },
];
export interface AiConfig { name: string; greeting: string; samples: string[]; tone: AiTone }
export const DEFAULT_AI_NAME = 'DostEdu AI';
export const DEFAULT_AI_GREETING = 'Salam! Mən DostEdu AI-yam, tədris köməkçisi. Mövzuları izah edə, imtahana hazırlığa kömək edə və saytdakı materiallardan mənbə göstərə bilərəm. AI səhv edə bilər, vacib məlumatı yoxlayın.';
export const DEFAULT_AI_SAMPLES: string[] = [
  'DostEdu nədir?', 'Platformada hansı bölmələr var?', 'Bu mövzunu sadə dildə izah et.', 'İmtahana hazırlaşmaq üçün mənə suallar hazırla.',
];
/** Boş sahə = standart. samples boşdursa standart sualları göstərmək üçün `[]` saxlanılır. */
export const DEFAULT_AI: AiConfig = { name: '', greeting: '', samples: [], tone: 'default' };

/* ------------------------------ Bildiriş şablonları ------------------------------ */

export interface TemplateDef { key: string; group: string; label: string; default: string; vars: string[] }
/**
 * Push və e-poçt bildirişlərinin mətni. Açarlar bazadakı `notif_text()` funksiyası ilə eynidir (miqrasiya 20261129000002);
 * standart mətnlər də orada təkrarlanır. `{ad}` yer tutucuları göndərilmə anında doldurulur.
 */
export const TEMPLATES: TemplateDef[] = [
  { key: 'message.title', group: 'Yeni mesaj (əməkdaşa)', label: 'Başlıq', default: 'DostEdu: {sender} sizə mesaj göndərdi', vars: ['sender', 'subject'] },
  { key: 'message.body', group: 'Yeni mesaj (əməkdaşa)', label: 'Mətn', default: '{subject}', vars: ['sender', 'subject'] },
  { key: 'guest.title', group: 'Təsdiqlənməmiş qonaq mesajı (əməkdaşa)', label: 'Başlıq', default: 'DostEdu: təsdiqlənməmiş qonaq mesajı ({sender})', vars: ['sender', 'subject'] },
  { key: 'guest.body', group: 'Təsdiqlənməmiş qonaq mesajı (əməkdaşa)', label: 'Mətn', default: '{subject}', vars: ['sender', 'subject'] },
  { key: 'read.title', group: 'Mesaj oxundu (tələbəyə)', label: 'Başlıq', default: 'DostEdu: mesajınız oxundu', vars: ['subject'] },
  { key: 'read.body', group: 'Mesaj oxundu (tələbəyə)', label: 'Mətn', default: '{subject}', vars: ['subject'] },
  { key: 'reply.title', group: 'Yeni cavab', label: 'Başlıq', default: 'DostEdu: {sender} cavab yazdı', vars: ['sender', 'text'] },
  { key: 'reply.body', group: 'Yeni cavab', label: 'Mətn', default: '{text}', vars: ['sender', 'text'] },
  { key: 'form.title', group: 'Yeni form açıldı (tələbələrə)', label: 'Başlıq', default: 'DostEdu: yeni form açıldı', vars: ['title'] },
  { key: 'form.body', group: 'Yeni form açıldı (tələbələrə)', label: 'Mətn', default: '{title}', vars: ['title'] },
];
export const TEMPLATE_BY_KEY: ReadonlyMap<string, TemplateDef> = new Map(TEMPLATES.map((x) => [x.key, x]));
export const TEMPLATE_GROUPS: string[] = [...new Set(TEMPLATES.map((x) => x.group))];
export const TEMPLATE_MAX = 300;
/** Şablonu nümunə dəyərlərlə doldurur (admin önizləməsi). Bilinməyən `{ad}` olduğu kimi qalır. */
export function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{([a-z]+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));
}
/** Şablondakı naməlum yer tutucular (yazı səhvi aşkarlamaq üçün). */
export function unknownPlaceholders(tpl: string, allowed: readonly string[]): string[] {
  return [...new Set([...tpl.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]).filter((k) => !allowed.includes(k)))];
}

export interface SiteConfig {
  theme: ThemeConfig;
  texts: Record<string, string>;
  nav: NavItem[];
  home: HomeConfig;
  features: FeaturesConfig;
  branding: BrandingConfig;
  seo: SeoConfig;
  categories: CategoriesConfig;
  auth: AuthConfig;
  ai: AiConfig;
  templates: Record<string, string>;
  /** Xüsusi CSS (yalnız admin; CSSOM ilə tətbiq olunur, CSP-yə uyğundur). */
  css: string;
}
export const DEFAULT_CONFIG: SiteConfig = {
  theme: DEFAULT_THEME, texts: {}, nav: DEFAULT_NAV, home: DEFAULT_HOME, features: DEFAULT_FEATURES, branding: DEFAULT_BRANDING, css: '',
  seo: DEFAULT_SEO, categories: DEFAULT_CATEGORIES, auth: DEFAULT_AUTH, ai: DEFAULT_AI, templates: {},
};

export type ConfigKey = 'theme' | 'texts' | 'nav' | 'home' | 'features' | 'branding' | 'custom_css' | 'seo' | 'categories' | 'auth' | 'ai' | 'templates';
export const CONFIG_KEYS: ConfigKey[] = ['theme', 'texts', 'nav', 'home', 'features', 'branding', 'custom_css', 'seo', 'categories', 'auth', 'ai', 'templates'];

/** Bölmələrin admin panelindəki adları (tarixçədə “nə dəyişib” göstərmək üçün). */
export const CONFIG_KEY_LABELS: Record<ConfigKey, string> = {
  get theme() { return L('Rənglər və şrift', 'Түстер мен қаріп', 'Colors and font'); }, get texts() { return L('Mətnlər', 'Мәтіндер', 'Texts'); }, get nav() { return L('Menyu', 'Мәзір', 'Menu'); }, get home() { return L('Ana səhifə', 'Басты бет', 'Home page'); }, get features() { return L('Funksiyalar', 'Функциялар', 'Features'); }, get branding() { return L('Brend', 'Бренд', 'Brand'); }, get custom_css() { return L('Xüsusi CSS', 'Арнайы CSS', 'Custom CSS'); },
  seo: 'SEO', get categories() { return L('Kateqoriyalar', 'Санаттар', 'Categories'); }, get auth() { return L('Qeydiyyat qaydaları', 'Тіркелу ережелері', 'Registration rules'); }, ai: 'DostEdu AI', get templates() { return L('Bildiriş şablonları', 'Хабарландыру үлгілері', 'Notification templates'); },
};

/* ------------------------------ Yoxlama köməkçiləri ------------------------------ */

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number, fallback = ''): string => (typeof v === 'string' ? v.trim().slice(0, max) : fallback);
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);
const num = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : fallback);

/** Daxili yol ("/yol", "/p/ad", "/#bolme") və ya https://. "//", "\\", "javascript:" və s. rədd edilir. */
export const isSafeUrl = (u: string) => /^\/([^/\s\\][^\s\\]*)?$/.test(u) || /^https:\/\/[^\s\\]+$/.test(u);
export const isExternalUrl = (u: string) => /^https:\/\//.test(u);

const tokenMap = (v: unknown): TokenMap => {
  const out: TokenMap = {};
  if (!isObj(v)) return out;
  for (const k of TOKEN_KEYS) { const x = v[k]; if (isHex(x)) out[k] = normalizeHex(x); }
  return out;
};

export function sanitizeCss(css: string): string {
  return css
    .replace(/<\/?style[^>]*>/gi, '')
    .replace(/@import[^;]*;?/gi, '')
    .replace(/expression\s*\(/gi, '(')
    .replace(/javascript:/gi, '')
    .replace(/-moz-binding\s*:[^;}]*/gi, '')
    .replace(/behavior\s*:[^;}]*/gi, '')
    .slice(0, 20000);
}

function normTheme(v: unknown): ThemeConfig {
  const d = DEFAULT_THEME;
  if (!isObj(v)) return d;
  const font = (x: unknown) => (typeof x === 'string' && FONTS[x] ? x : '');
  return {
    light: tokenMap(v.light), dark: tokenMap(v.dark),
    applyToPanel: bool(v.applyToPanel, d.applyToPanel),
    fontSans: font(v.fontSans), fontDisplay: font(v.fontDisplay),
    fontScale: num(v.fontScale, 85, 130, d.fontScale),
    radius: oneOf(v.radius, ['sharp', 'default', 'soft', 'round'] as const, d.radius),
    shadow: oneOf(v.shadow, ['none', 'soft', 'default', 'strong'] as const, d.shadow),
    containerWidth: num(v.containerWidth, 960, 1920, d.containerWidth),
    animations: bool(v.animations, d.animations), heroPattern: bool(v.heroPattern, d.heroPattern),
    defaultMode: oneOf(v.defaultMode, ['system', 'light', 'dark'] as const, d.defaultMode),
  };
}

function normTexts(v: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (!TEXT_BY_KEY.has(k) || typeof x !== 'string') continue;
    const s = x.trim().slice(0, 600);
    if (s) out[k] = s;
  }
  return out;
}

const safeId = (x: unknown, fallback: string) => (typeof x === 'string' && /^[a-z0-9_-]{1,40}$/i.test(x) ? x : fallback);

function normNav(v: unknown): NavItem[] {
  const raw = isObj(v) ? v.items : v;
  if (!Array.isArray(raw)) return DEFAULT_NAV;
  const out: NavItem[] = [];
  const seen = new Set<string>();
  raw.slice(0, 20).forEach((x, i) => {
    if (!isObj(x)) return;
    const label = str(x.label, 40);
    const to = str(x.to, 300);
    if (!label || !isSafeUrl(to)) return;
    let id = safeId(x.id, `n${i + 1}`);
    while (seen.has(id)) id = `${id}x`;
    seen.add(id);
    out.push({ id, label, to, visible: bool(x.visible, true) });
  });
  return out;
}

function normHome(v: unknown): HomeConfig {
  const d = DEFAULT_HOME;
  if (!isObj(v)) return d;
  const seen = new Set<HomeSectionId>();
  const sections: HomeConfig['sections'] = [];
  if (Array.isArray(v.sections)) {
    for (const s of v.sections) {
      if (!isObj(s)) continue;
      const id = oneOf(s.id, HOME_SECTION_IDS, '' as HomeSectionId);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      sections.push({ id, visible: bool(s.visible, true) });
    }
  }
  for (const id of HOME_SECTION_IDS) if (!seen.has(id)) sections.push({ id, visible: true });

  let quickLinks = d.quickLinks;
  if (Array.isArray(v.quickLinks)) {
    quickLinks = [];
    v.quickLinks.slice(0, 8).forEach((x, i) => {
      if (!isObj(x)) return;
      const title = str(x.title, 40), to = str(x.to, 300);
      if (!title || !isSafeUrl(to)) return;
      quickLinks.push({ id: safeId(x.id, `q${i + 1}`), title, text: str(x.text, 80), to, icon: oneOf(x.icon, ICON_NAMES, 'Link') });
    });
  }
  const c = isObj(v.counts) ? v.counts : {};
  const h = isObj(v.hero) ? v.hero : {};
  const hero: HeroBgConfig = {
    mode: oneOf(h.mode, ['default', 'image', 'gradient'] as const, 'default'),
    imageUrl: imgUrl(h.imageUrl),
    from: isHex(h.from) ? normalizeHex(h.from) : DEFAULT_HERO.from,
    to: isHex(h.to) ? normalizeHex(h.to) : DEFAULT_HERO.to,
    angle: num(h.angle, 0, 360, DEFAULT_HERO.angle),
    overlay: num(h.overlay, 0, 80, DEFAULT_HERO.overlay),
  };
  // Şəkil rejimi şəkilsiz mənasızdır: standarta qayıdır.
  if (hero.mode === 'image' && !hero.imageUrl) hero.mode = 'default';
  return {
    sections, quickLinks, hero,
    showInstitutionChip: bool(v.showInstitutionChip, d.showInstitutionChip),
    showStats: bool(v.showStats, d.showStats),
    counts: { announcements: num(c.announcements, 1, 12, 3), materials: num(c.materials, 1, 12, 3), events: num(c.events, 1, 12, 3) },
  };
}

/** ISO vaxt → təmiz ISO (UTC); yanlış/boş → ''. */
const isoDate = (v: unknown): string => { if (typeof v !== 'string' || !v.trim()) return ''; const t = Date.parse(v); return Number.isFinite(t) ? new Date(t).toISOString() : ''; };

function normBanner(v: unknown): BannerConfig {
  const b = isObj(v) ? v : {};
  const url = str(b.url, 300);
  return {
    enabled: bool(b.enabled, false), text: str(b.text, 300), url: isSafeUrl(url) ? url : '', tone: oneOf(b.tone, ['brand', 'warn', 'danger'] as const, 'brand'),
    startsAt: isoDate(b.startsAt), endsAt: isoDate(b.endsAt),
  };
}

function normBannerQueue(v: unknown): QueuedBanner[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: QueuedBanner[] = [];
  v.slice(0, BANNER_QUEUE_MAX).forEach((x, i) => {
    if (!isObj(x)) return;
    let id = safeId(x.id, `b${i + 1}`);
    while (seen.has(id)) id = `${id}x`.slice(0, 40);
    seen.add(id);
    out.push({ id, ...normBanner(x) });
  });
  return out;
}

function normFeatures(v: unknown): FeaturesConfig {
  const d = DEFAULT_FEATURES;
  if (!isObj(v)) return d;
  const m = isObj(v.maintenance) ? v.maintenance : {};
  return {
    registration: bool(v.registration, d.registration), chatWidget: bool(v.chatWidget, d.chatWidget), themeToggle: bool(v.themeToggle, d.themeToggle),
    installPrompt: bool(v.installPrompt, d.installPrompt), topStrip: bool(v.topStrip, d.topStrip), stickyHeader: bool(v.stickyHeader, d.stickyHeader),
    footerInstitutionCard: bool(v.footerInstitutionCard, d.footerInstitutionCard),
    banner: normBanner(v.banner),
    bannerQueue: normBannerQueue(v.bannerQueue),
    maintenance: { enabled: bool(m.enabled, false), title: str(m.title, 120) || DEFAULT_MAINTENANCE.title, message: str(m.message, 600) || DEFAULT_MAINTENANCE.message },
  };
}

const imgUrl = (v: unknown) => { const s = str(v, 500); return /^https:\/\/[^\s\\"'<>]+$/.test(s) ? s : ''; };

function normSocial(v: unknown): SocialLink[] {
  if (!Array.isArray(v)) return [];
  const out: SocialLink[] = [];
  v.slice(0, 8).forEach((x, i) => {
    if (!isObj(x)) return;
    const url = str(x.url, 300);
    if (!isExternalUrl(url) || !isSafeUrl(url)) return;
    out.push({ id: safeId(x.id, `s${i + 1}`), platform: oneOf(x.platform, SOCIAL_KEYS, 'website'), url, visible: bool(x.visible, true) });
  });
  return out;
}

function normBranding(v: unknown): BrandingConfig {
  const d = DEFAULT_BRANDING;
  if (!isObj(v)) return d;
  return {
    logoUrl: imgUrl(v.logoUrl), faviconUrl: imgUrl(v.faviconUrl), orgName: str(v.orgName, 120), topStripText: str(v.topStripText, 160),
    showSiteName: bool(v.showSiteName, d.showSiteName), logoShape: oneOf(v.logoShape, ['round', 'square', 'none'] as const, d.logoShape),
    social: normSocial(v.social),
  };
}


function normSeo(v: unknown): SeoConfig {
  if (!isObj(v)) return DEFAULT_SEO;
  const pages: SeoConfig['pages'] = {};
  const raw = isObj(v.pages) ? v.pages : {};
  for (const id of SEO_PAGE_IDS) {
    const x = raw[id];
    if (!isObj(x)) continue;
    const page = { title: str(x.title, SEO_TITLE_MAX), description: str(x.description, SEO_DESC_MAX), image: imgUrl(x.image) };
    if (page.title || page.description || page.image) pages[id] = page;
  }
  return { ogImageUrl: imgUrl(v.ogImageUrl), pages };
}

function normCategories(v: unknown): CategoriesConfig {
  const d = DEFAULT_CATEGORIES;
  const src = isObj(v) ? v : {};
  const group = <K extends string>(keys: readonly K[], defs: Record<K, CategoryDef>, raw: unknown): Record<K, CategoryDef> => {
    const r = isObj(raw) ? raw : {};
    const out = {} as Record<K, CategoryDef>;
    for (const k of keys) {
      const x = isObj(r[k]) ? (r[k] as Record<string, unknown>) : {};
      out[k] = { label: str(x.label, 30) || defs[k].label, tone: oneOf(x.tone, CAT_TONES.map((t) => t.value), defs[k].tone) };
    }
    return out;
  };
  return { announcements: group(ANNOUNCEMENT_CAT_KEYS, d.announcements, src.announcements), events: group(EVENT_CAT_KEYS, d.events, src.events) };
}

function normAuth(v: unknown): AuthConfig {
  const d = DEFAULT_AUTH;
  if (!isObj(v)) return d;
  const domains = Array.isArray(v.allowedDomains) ? v.allowedDomains : [];
  const clean = [...new Set(domains.filter((x): x is string => typeof x === 'string').map((x) => x.trim().toLowerCase().replace(/^@/, '')).filter((x) => DOMAIN_RE.test(x)))].slice(0, 20);
  return { allowedDomains: clean };
}

function normAi(v: unknown): AiConfig {
  if (!isObj(v)) return DEFAULT_AI;
  const samples = (Array.isArray(v.samples) ? v.samples : []).filter((x): x is string => typeof x === 'string').map((x) => x.trim().slice(0, 120)).filter(Boolean).slice(0, 6);
  return { name: str(v.name, 40), greeting: str(v.greeting, 600), samples, tone: oneOf(v.tone, ['default', 'formal', 'friendly', 'brief'] as const, 'default') };
}

function normTemplates(v: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (!TEMPLATE_BY_KEY.has(k) || typeof x !== 'string') continue;
    const s = x.trim().slice(0, TEMPLATE_MAX);
    if (s) out[k] = s;
  }
  return out;
}

/** Bazadan gələn xam sətirlər (açar → JSON) və ya idxal olunan obyekt → etibarlı SiteConfig. Naməlum/səhv hissə standarta qayıdır. */
export function normalizeConfig(raw: Partial<Record<ConfigKey, unknown>> | null | undefined): SiteConfig {
  const r = raw ?? {};
  const cssRaw = isObj(r.custom_css) ? r.custom_css.css : typeof r.custom_css === 'string' ? r.custom_css : '';
  return {
    theme: normTheme(r.theme), texts: normTexts(r.texts), nav: normNav(r.nav), home: normHome(r.home),
    features: normFeatures(r.features), branding: normBranding(r.branding),
    seo: normSeo(r.seo), categories: normCategories(r.categories), auth: normAuth(r.auth), ai: normAi(r.ai), templates: normTemplates(r.templates),
    css: sanitizeCss(typeof cssRaw === 'string' ? cssRaw : ''),
  };
}

/** SiteConfig → bazaya yazılacaq sətirlər. */
export function configToRows(c: SiteConfig): Record<ConfigKey, Record<string, unknown>> {
  return {
    theme: { ...c.theme }, texts: { ...c.texts }, nav: { items: c.nav }, home: { ...c.home },
    features: { ...c.features }, branding: { ...c.branding }, custom_css: { css: c.css },
    seo: { ...c.seo }, categories: { ...c.categories }, auth: { ...c.auth }, ai: { ...c.ai }, templates: { ...c.templates },
  };
}

/** İdxal/ixrac: bir JSON faylı. */
export const EXPORT_VERSION = 1;
export const exportConfig = (c: SiteConfig) => JSON.stringify({ version: EXPORT_VERSION, ...configToRows(c) }, null, 2);
export function importConfig(text: string): SiteConfig {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error('invalid-config-file'); }
  if (!isObj(data) || !CONFIG_KEYS.some((k) => k in data)) throw new Error('invalid-config-file');
  return normalizeConfig(data as Partial<Record<ConfigKey, unknown>>);
}

/** Dəyişən açarlar (yalnız dəyişən sətirləri yazmaq üçün). */
export function changedKeys(a: SiteConfig, b: SiteConfig): ConfigKey[] {
  const ra = configToRows(a), rb = configToRows(b);
  return CONFIG_KEYS.filter((k) => JSON.stringify(ra[k]) !== JSON.stringify(rb[k]));
}

/** Saxlamadan əvvəl qaralamanın səhvləri (normalizeConfig səhv elementləri səssiz atır; admin isə nəyin atıldığını bilməlidir). */
export function validateDraft(c: SiteConfig): string[] {
  const errs: string[] = [];
  c.nav.forEach((n, i) => {
    if (!n.label.trim()) errs.push(L(`Menyu, ${i + 1}-ci element: mətn boşdur`, `Мәзір, ${i + 1}-элемент: мәтін бос`, `Menu item ${i + 1}: label is empty`));
    else if (!isSafeUrl(n.to.trim())) errs.push(L(`Menyu “${n.label}”: keçid /yol (daxili) və ya https:// ilə başlamalıdır`, `Мәзір «${n.label}»: сілтеме /жол (ішкі) немесе https:// арқылы басталуы керек`, `Menu “${n.label}”: link must start with /path (internal) or https://`));
  });
  c.home.quickLinks.forEach((q, i) => {
    if (!q.title.trim()) errs.push(L(`Sürətli keçid ${i + 1}: başlıq boşdur`, `Жылдам сілтеме ${i + 1}: тақырып бос`, `Quick link ${i + 1}: title is empty`));
    else if (!isSafeUrl(q.to.trim())) errs.push(L(`Sürətli keçid “${q.title}”: keçid /yol (daxili) və ya https:// ilə başlamalıdır`, `Жылдам сілтеме «${q.title}»: сілтеме /жол (ішкі) немесе https:// арқылы басталуы керек`, `Quick link “${q.title}”: link must start with /path (internal) or https://`));
  });
  const b = c.features.banner;
  if (b.enabled && !b.text.trim()) errs.push(L('Elan zolağı aktivdir, lakin mətni boşdur', 'Хабарландыру жолағы қосулы, бірақ мәтіні бос', 'The announcement banner is enabled but has no text'));
  if (b.url.trim() && !isSafeUrl(b.url.trim())) errs.push(L('Elan zolağının keçidi /yol (daxili) və ya https:// ilə başlamalıdır', 'Хабарландыру жолағының сілтемесі /жол (ішкі) немесе https:// арқылы басталуы керек', 'The banner link must start with /path (internal) or https://'));
  c.features.bannerQueue.forEach((q, i) => {
    const n = L(`Zolaq növbəsi, ${i + 1}-ci zolaq`, `Жолақ кезегі, ${i + 1}-жолақ`, `Banner queue, banner ${i + 1}`);
    if (q.enabled && !q.text.trim()) errs.push(L(`${n}: aktivdir, lakin mətni boşdur`, `${n}: қосулы, бірақ мәтіні бос`, `${n}: enabled but has no text`));
    if (q.url.trim() && !isSafeUrl(q.url.trim())) errs.push(L(`${n}: keçid /yol (daxili) və ya https:// ilə başlamalıdır`, `${n}: сілтеме /жол (ішкі) немесе https:// арқылы басталуы керек`, `${n}: link must start with /path (internal) or https://`));
    if (q.startsAt && q.endsAt && Date.parse(q.endsAt) <= Date.parse(q.startsAt)) errs.push(L(`${n}: bitmə vaxtı başlama vaxtından sonra olmalıdır`, `${n}: аяқталу уақыты басталу уақытынан кейін болуы керек`, `${n}: end time must be after start time`));
  });
  for (const [name, u] of [[L('Loqo', 'Логотип', 'Logo'), c.branding.logoUrl], ['Favicon', c.branding.faviconUrl]] as const) {
    if (u.trim() && !/^https:\/\/[^\s\\"'<>]+$/.test(u.trim())) errs.push(L(`${name}: ünvan https:// ilə başlamalıdır`, `${name}: мекенжай https:// арқылы басталуы керек`, `${name}: URL must start with https://`));
  }
  c.branding.social.forEach((s) => { if (!/^https:\/\/[^\s\\]+$/.test(s.url.trim())) errs.push(L(`${SOCIAL_PLATFORMS[s.platform]}: keçid https:// ilə başlamalıdır`, `${SOCIAL_PLATFORMS[s.platform]}: сілтеме https:// арқылы басталуы керек`, `${SOCIAL_PLATFORMS[s.platform]}: link must start with https://`)); });
  if (c.features.maintenance.enabled && !c.features.maintenance.message.trim()) errs.push(L('Texniki iş rejimi aktivdir, lakin mətni boşdur', 'Техникалық қызмет режимі қосулы, бірақ мәтіні бос', 'Maintenance mode is enabled but has no text'));
  if (b.startsAt && b.endsAt && Date.parse(b.endsAt) <= Date.parse(b.startsAt)) errs.push(L('Elan zolağı: bitmə vaxtı başlama vaxtından sonra olmalıdır', 'Хабарландыру жолағы: аяқталу уақыты басталу уақытынан кейін болуы керек', 'Announcement banner: end time must be after start time'));
  if (c.home.hero.mode === 'image' && !c.home.hero.imageUrl.trim()) errs.push(L('Ana səhifə fonu “Şəkil” seçilib, lakin şəkil yüklənməyib', 'Басты бет фонына «Сурет» таңдалған, бірақ сурет жүктелмеген', '“Image” is selected for the home background but no image is uploaded'));
  for (const id of SEO_PAGE_IDS) {
    const img = c.seo.pages[id]?.image;
    if (img && !/^https:\/\//.test(img)) errs.push(L('SEO: paylaşım şəkli https:// ilə başlamalıdır', 'SEO: бөлісу суреті https:// арқылы басталуы керек', 'SEO: share image must start with https://'));
  }
  for (const d of c.auth.allowedDomains) if (!DOMAIN_RE.test(d)) errs.push(L(`Qeydiyyat: “${d}” düzgün domen deyil`, `Тіркелу: «${d}» жарамды домен емес`, `Registration: “${d}” is not a valid domain`));
  for (const [k, v] of Object.entries(c.templates)) {
    const bad = unknownPlaceholders(v, TEMPLATE_BY_KEY.get(k)?.vars ?? []);
    if (bad.length) errs.push(L(`Bildiriş şablonu “${TEMPLATE_BY_KEY.get(k)?.group} / ${TEMPLATE_BY_KEY.get(k)?.label}”: naməlum yer tutucu {${bad[0]}}`, `Хабарландыру үлгісі «${tl(TEMPLATE_BY_KEY.get(k)?.group ?? '')} / ${tl(TEMPLATE_BY_KEY.get(k)?.label ?? '')}»: белгісіз орынбасар {${bad[0]}}`, `Notification template “${tl(TEMPLATE_BY_KEY.get(k)?.group ?? '')} / ${tl(TEMPLATE_BY_KEY.get(k)?.label ?? '')}”: unknown placeholder {${bad[0]}}`));
  }
  const open = (c.css.match(/\{/g) ?? []).length, close = (c.css.match(/\}/g) ?? []).length;
  if (open !== close) errs.push(L('Xüsusi CSS-də { və } sayı bərabər deyil', 'Арнайы CSS-те { және } саны тең емес', 'The number of { and } in custom CSS does not match'));
  return errs;
}
