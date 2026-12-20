import { beforeEach, describe, expect, it } from 'vitest';
import { TEXTS } from '@/config/texts';
import { EXTRA_AZ, TRANSLATIONS } from '@/config/textsI18n';
import { DEFAULT_NAV } from '@/lib/siteConfig';
import { getLang, isLang, LANG_STORAGE_KEY, setLang } from '@/lib/lang';

const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('translations', () => {
  for (const lang of ['kk', 'en'] as const) {
    it(`${lang}: every registry text is translated with the same placeholders`, () => {
      for (const t of TEXTS) {
        const tr = TRANSLATIONS[lang][t.key];
        expect(tr, t.key).toBeTruthy();
        expect(vars(tr), t.key).toEqual(vars(t.default));
      }
    });

    it(`${lang}: nav labels and extra keys are translated`, () => {
      for (const n of DEFAULT_NAV) expect(TRANSLATIONS[lang][`nav.${n.id}`], n.id).toBeTruthy();
      for (const k of Object.keys(EXTRA_AZ)) expect(TRANSLATIONS[lang][k], k).toBeTruthy();
    });
  }
});

describe('language store', () => {
  beforeEach(() => setLang('az'));

  it('validates language codes', () => {
    expect(isLang('kk')).toBe(true);
    expect(isLang('ru')).toBe(false);
  });

  it('switches language, persists it and updates the document', () => {
    setLang('kk');
    expect(getLang()).toBe('kk');
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('kk');
    expect(document.documentElement.lang).toBe('kk');
  });
});
