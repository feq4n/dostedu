import { beforeEach, describe, expect, it } from 'vitest';
import { TEXTS } from '@/config/texts';
import { UI } from '@/config/uiStrings';
import { CAT_TONES, FONTS, HOME_SECTION_LABELS, MODE_OPTIONS, RADIUS_OPTIONS, SHADOW_OPTIONS, TEMPLATES } from '@/lib/siteConfig';
import { tl } from '@/lib/adminLabels';
import { announcementCategories, eventCategories } from '@/utils/labels';
import { resolveCategoryLabel } from '@/lib/categoryLabels';
import { EXTRA_AZ, TRANSLATIONS } from '@/config/textsI18n';
import { DEFAULT_NAV } from '@/lib/siteConfig';
import { getLang, isLang, LANG_STORAGE_KEY, setLang } from '@/lib/lang';

const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('translations', () => {
  it('every static UI entry has three non-empty translations with matching placeholders', () => {
    for (const [key, values] of Object.entries(UI)) {
      expect(values, key).toHaveLength(3);
      expect(values.every((value) => typeof value === 'string' && value.trim().length > 0), key).toBe(true);
      expect(vars(values[1]), `${key} (kk)`).toEqual(vars(values[0]));
      expect(vars(values[2]), `${key} (en)`).toEqual(vars(values[0]));
    }
  });

  it('custom category labels use their saved translation and fall back to the original label', () => {
    const category = { label: 'Yeni kateqoriya', i18n: { kk: 'Жаңа санат', en: 'New category' } };
    expect(resolveCategoryLabel(category, 'Ümumi', 'General', 'az')).toBe('Yeni kateqoriya');
    expect(resolveCategoryLabel(category, 'Ümumi', 'General', 'kk')).toBe('Жаңа санат');
    expect(resolveCategoryLabel(category, 'Ümumi', 'General', 'en')).toBe('New category');
    expect(resolveCategoryLabel({ label: 'Yeni kateqoriya' }, 'Ümumi', 'General', 'en')).toBe('Yeni kateqoriya');
    expect(resolveCategoryLabel({ label: 'Ümumi' }, 'Ümumi', 'General', 'en')).toBe('General');
  });

  it('default announcement and event category labels follow the active language', () => {
    setLang('az');
    expect(announcementCategories.umumi).toBe('Ümumi');
    expect(eventCategories.seminar).toBe('Seminar');
    setLang('kk');
    expect(announcementCategories.umumi).toBe('Жалпы');
    expect(eventCategories.seminar).toBe('Семинар');
    setLang('en');
    expect(announcementCategories.umumi).toBe('General');
    expect(eventCategories.seminar).toBe('Seminar');
    setLang('az');
  });

  it('dynamic Appearance labels are translated in Kazakh and English', () => {
    const labels = [
      ...Object.values(HOME_SECTION_LABELS),
      ...CAT_TONES.map((item) => item.label),
      ...RADIUS_OPTIONS.map((item) => item.label),
      ...SHADOW_OPTIONS.map((item) => item.label),
      ...MODE_OPTIONS.map((item) => item.label),
      ...TEMPLATES.flatMap((item) => [item.group, item.label]),
      FONTS.system.label,
    ];
    for (const lang of ['kk', 'en'] as const) {
      setLang(lang);
      for (const label of labels) expect(tl(label), `${lang}: ${label}`).not.toBe(label);
    }
    setLang('az');
  });

  for (const lang of ['kk', 'en'] as const) {
    it(`${lang}: every registry text is translated with the same placeholders`, () => {
      for (const t of TEXTS) {
        const tr = TRANSLATIONS[lang][t.key];
        expect(tr, t.key).toBeTruthy();
        expect(vars(tr), t.key).toEqual(vars(t.default));
      }
    });

    it(`${lang}: nav labels and extra keys are translated with the same placeholders`, () => {
      for (const n of DEFAULT_NAV) expect(TRANSLATIONS[lang][`nav.${n.id}`], n.id).toBeTruthy();
      for (const [k, az] of Object.entries(EXTRA_AZ)) {
        const tr = TRANSLATIONS[lang][k];
        expect(tr, k).toBeTruthy();
        expect(vars(tr), k).toEqual(vars(az));
      }
    });

    it(`${lang}: home hero is translated`, () => {
      expect(TRANSLATIONS[lang]['home.hero.title']).toBeTruthy();
      expect(TRANSLATIONS[lang]['home.hero.text']).toBeTruthy();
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

  it('syncs a language change received from another tab', () => {
    window.dispatchEvent(new StorageEvent('storage', {
      key: LANG_STORAGE_KEY,
      oldValue: 'az',
      newValue: 'en',
    }));
    expect(getLang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('falls back to Azerbaijani when another tab stores an unsupported language', () => {
    setLang('kk');
    window.dispatchEvent(new StorageEvent('storage', {
      key: LANG_STORAGE_KEY,
      oldValue: 'kk',
      newValue: 'ru',
    }));
    expect(getLang()).toBe('az');
    expect(document.documentElement.lang).toBe('az');
  });
});
