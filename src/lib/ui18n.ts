import { getLang, useLang, type Lang } from '@/lib/lang';
import { UI, type UiKey } from '@/config/uiStrings';
import { fillVars } from '@/config/texts';

const IDX: Record<Lang, 0 | 1 | 2> = { az: 0, kk: 1, en: 2 };
const LOCALES: Record<Lang, string> = { az: 'az-AZ', kk: 'kk-KZ', en: 'en-GB' };

type Vars = Record<string, string | number>;

/** Cari dilə uyğun BCP 47 locale (Date.toLocale*String və localeCompare üçün). */
export const localeOf = (lang: Lang = getLang()): string => LOCALES[lang];

/** Cari dildə mətn qaytarır (komponentdən kənarda: xəta mesajları, utilitlər). */
export function tr(key: UiKey, vars?: Vars, lang: Lang = getLang()): string {
  return fillVars(UI[key][IDX[lang]], vars);
}

/** Komponentlər üçün: dil dəyişəndə komponent yenidən çəkilir. */
export function useT() {
  const lang = useLang();
  return (key: UiKey, vars?: Vars) => tr(key, vars, lang);
}

/**
 * Dilə görə dəyişən `Record` (etiket cədvəlləri üçün). Dəyər hər oxunuşda cari dildən götürülür,
 * ona görə köhnə `labels[key]` yazılışı olduğu kimi işləyir.
 */
export function localizedRecord<K extends string>(tables: Record<Lang, Record<K, string>>): Record<K, string> {
  return new Proxy({} as Record<K, string>, {
    get: (_t, k) => (typeof k === 'string' ? tables[getLang()][k as K] : undefined),
    has: (_t, k) => typeof k === 'string' && k in tables.az,
    ownKeys: () => Reflect.ownKeys(tables.az),
    getOwnPropertyDescriptor: (_t, k) =>
      typeof k === 'string' && k in tables.az ? { enumerable: true, configurable: true, writable: false, value: tables[getLang()][k as K] } : undefined,
  });
}

/** Dilə görə dəyişən massiv (həftə günləri və s.). */
export function localizedList(tables: Record<Lang, readonly string[]>): readonly string[] {
  return new Proxy([] as string[], {
    get: (_t, k) => Reflect.get(tables[getLang()], k),
    has: (_t, k) => Reflect.has(tables[getLang()], k),
  });
}
