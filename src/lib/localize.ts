import { useMemo } from 'react';
import { getLang, useLang, type Lang } from '@/lib/lang';

/** Məzmun tərcümələri (DB-dəki `i18n` sütunu). Azərbaycanca mətn əsas sahələrdə qalır. */
export type Translations = Partial<Record<'kk' | 'en', Record<string, string>>>;

const SOURCE = Symbol('source');

/** `i18n` sahəsi olan obyektlərdə (massiv və iç-içə obyektlər daxil) mətnləri seçilmiş dilə çevirir; boş tərcümə AZ qalır. */
export function localize<T>(value: T, lang: Lang = getLang()): T {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang)) as T;
  if (!value || typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype) return value;
  const source = ((value as { [SOURCE]?: object })[SOURCE] ?? value) as Record<string, unknown>;
  if (!('i18n' in source)) return Object.fromEntries(Object.entries(source).map(([k, v]) => [k, localize(v, lang)])) as T;
  const found = lang === 'az' ? undefined : (source.i18n as Translations | null)?.[lang];
  const out: Record<string | symbol, unknown> = { ...source, [SOURCE]: source };
  for (const [k, v] of Object.entries(found ?? {})) if (typeof v === 'string' && v.trim() && k in source) out[k] = v;
  return out as T;
}

export function useLocalized<T>(value: T): T {
  const lang = useLang();
  return useMemo(() => localize(value, lang), [value, lang]);
}
