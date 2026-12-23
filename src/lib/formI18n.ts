import type { Lang } from '@/lib/lang';

/** Forma tərcümələri. Variantlar bir mətndə saxlanılır: hər sətirdə biri, əsas variantlarla eyni sırada. */
export type FormI18n = Partial<Record<'kk' | 'en', Record<string, string>>>;

declare module '@/lib/forms' {
  interface FormField { i18n?: FormI18n }
}

/** Seçilmiş dildəki tərcümə; boşdursa azərbaycanca mətn qalır. */
export function pick(i18n: FormI18n | undefined, lang: Lang, key: string, fallback: string): string {
  return (lang === 'az' ? '' : i18n?.[lang]?.[key]?.trim()) || fallback;
}

/** Yalnız göstərmək üçün: cavab kimi həmişə əsas (AZ) variant göndərilir. */
export function optionLabels(i18n: FormI18n | undefined, lang: Lang, options: string[]): string[] {
  const t = pick(i18n, lang, 'options', '').split('\n').map((s) => s.trim()).filter(Boolean);
  return t.length === options.length ? t : options;
}

/** Boş tərcümələri atır. */
export function cleanI18n(raw: unknown): FormI18n {
  const out: FormI18n = {};
  for (const lang of ['kk', 'en'] as const) {
    const entries = Object.entries((raw as FormI18n | null)?.[lang] ?? {}).filter(([, v]) => typeof v === 'string' && v.trim());
    if (entries.length) out[lang] = Object.fromEntries(entries);
  }
  return out;
}
