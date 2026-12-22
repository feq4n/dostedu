/**
 * Komponentlərin içindəki sabit mətnlər. Hər açar üç dildə birlikdə yazılır: [az, kk, en].
 * Üç elementli kortej tələb olunduğu üçün tərcüməni buraxmaq mümkün deyil (TypeScript xəta verir).
 * `{ad}` kimi yer tutucular `useT()` / `tr()` çağırışında əvəz olunur.
 * Admin panelindən dəyişdirilən mətnlər `texts.ts` / `textsI18n.ts` reyestrində qalır.
 * Mətnlər sahələrə görə ayrı fayllardadır (uiCore, uiPublic, uiPages, uiMisc, uiErrors, uiMessaging, uiForms, uiExtra) və burada birləşdirilir.
 * Yeni fayl əlavə edəndə yalnız aşağıdakı `UI` obyektinə yayılma (spread) yazın.
 */
import { UI_CORE } from '@/config/uiCore';
import { UI_PUBLIC } from '@/config/uiPublic';
import { UI_PAGES } from '@/config/uiPages';
import { UI_MISC } from '@/config/uiMisc';
import { UI_ERRORS } from '@/config/uiErrors';
import { UI_MESSAGING } from '@/config/uiMessaging';
import { UI_FORMS } from '@/config/uiForms';
import { UI_EXTRA } from '@/config/uiExtra';

export type Tri = readonly [az: string, kk: string, en: string];

export const UI = { ...UI_CORE, ...UI_PUBLIC, ...UI_PAGES, ...UI_MISC, ...UI_ERRORS, ...UI_MESSAGING, ...UI_FORMS, ...UI_EXTRA } as const satisfies Record<string, Tri>;

export type UiKey = keyof typeof UI;
