/**
 * Komponentlərin içindəki sabit mətnlər. Hər açar üç dildə birlikdə yazılır: [az, kk, en].
 * Üç elementli kortej tələb olunduğu üçün tərcüməni buraxmaq mümkün deyil (TypeScript xəta verir).
 * `{ad}` kimi yer tutucular `useT()` / `tr()` çağırışında əvəz olunur.
 * Admin panelindən dəyişdirilən mətnlər `texts.ts` / `textsI18n.ts` reyestrində qalır.
 * Mətnlər sahələrə görə fayllara bölünür (uiPublic.ts, uiPages.ts, uiMisc.ts, uiErrors.ts, uiMessaging.ts) və burada birləşdirilir.
 */
import { UI_PUBLIC } from '@/config/uiPublic';
import { UI_PAGES } from '@/config/uiPages';
import { UI_MISC } from '@/config/uiMisc';
import { UI_ERRORS } from '@/config/uiErrors';
import { UI_MESSAGING } from '@/config/uiMessaging';

export type Tri = readonly [az: string, kk: string, en: string];

const UI_CORE = {
  // 404
  'notFound.title': ['Səhifə tapılmadı', 'Бет табылмады', 'Page not found'],
  'notFound.text': ['Axtardığınız ünvan mövcud deyil və ya köçürülüb.', 'Іздеген мекенжайыңыз жоқ немесе басқа жерге көшірілген.', 'The address you are looking for does not exist or has been moved.'],
  'notFound.home': ['Ana səhifə', 'Басты бет', 'Home'],
  'notFound.announcements': ['Elanlar', 'Хабарландырулар', 'Announcements'],

  // Texniki işlər
  'maintenance.seo': ['Texniki işlər', 'Техникалық жұмыстар', 'Maintenance'],
  'maintenance.adminLogin': ['Administrator girişi', 'Әкімші кіруі', 'Administrator login'],

  // Komanda
  'team.title': ['Komandamız', 'Біздің команда', 'Our team'],
  'team.seo': ['Platformanı hazırlayan və idarə edən komanda.', 'Платформаны әзірлеген және басқаратын команда.', 'The team that built and runs the platform.'],
  'team.text': ['Platformanı hazırlayan və idarə edən insanlar.', 'Платформаны әзірлеген және басқаратын адамдар.', 'The people who built and run the platform.'],
  'team.other': ['Digər', 'Басқалар', 'Other'],
  'team.emptyTitle': ['Komanda üzvləri hələ əlavə olunmayıb', 'Команда мүшелері әлі қосылмаған', 'No team members have been added yet'],
  'team.emptyText': ['Üzvlər əlavə olunduqda burada görünəcək.', 'Мүшелер қосылған кезде осында көрінеді.', 'Members will appear here once they are added.'],
} as const satisfies Record<string, Tri>;

export const UI = { ...UI_CORE, ...UI_PUBLIC, ...UI_PAGES, ...UI_MISC, ...UI_ERRORS, ...UI_MESSAGING } as const satisfies Record<string, Tri>;

export type UiKey = keyof typeof UI;
