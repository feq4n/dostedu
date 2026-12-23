import type { Lang } from '@/lib/lang';

export interface LocalizedCategoryLabel {
  label: string;
  i18n?: Partial<Record<'kk' | 'en', string>>;
}

/** Select an explicit translation, otherwise translate unchanged built-in labels, then fall back to the authored label. */
export function resolveCategoryLabel(category: LocalizedCategoryLabel, defaultLabel: string, localizedDefault: string | undefined, lang: Lang): string {
  if (lang === 'az') return category.label;
  const translated = category.i18n?.[lang]?.trim();
  if (translated) return translated;
  if (category.label === defaultLabel && localizedDefault) return localizedDefault;
  return category.label;
}
