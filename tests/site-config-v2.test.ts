import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, fillTemplate, isBannerLive, normalizeConfig, unknownPlaceholders, validateDraft } from '@/lib/siteConfig';

const banner = (p: object) => ({ ...DEFAULT_CONFIG.features.banner, enabled: true, text: 'Qəbul', ...p });

describe('elan zolağı tarixi', () => {
  const t = (s: string) => Date.parse(s);
  it('başlamadan əvvəl görünmür, aralıqda görünür, bitəndə itir', () => {
    const b = banner({ startsAt: '2026-12-01T00:00:00.000Z', endsAt: '2026-12-05T00:00:00.000Z' });
    expect(isBannerLive(b, t('2026-11-30T00:00:00Z'))).toBe(false);
    expect(isBannerLive(b, t('2026-12-02T00:00:00Z'))).toBe(true);
    expect(isBannerLive(b, t('2026-12-05T00:00:00Z'))).toBe(false);
  });
  it('tarixsiz zolaq həmişə görünür, mətnsiz və ya söndürülmüş görünmür', () => {
    expect(isBannerLive(banner({}))).toBe(true);
    expect(isBannerLive(banner({ text: '' }))).toBe(false);
    expect(isBannerLive(banner({ enabled: false }))).toBe(false);
  });
  it('yanlış tarix təmizlənir, bitmə başlamadan əvvəl olarsa səhv verilir', () => {
    const c = normalizeConfig({ features: { banner: { enabled: true, text: 'x', startsAt: 'xyz', endsAt: '2026-12-05T00:00:00Z' } } });
    expect(c.features.banner.startsAt).toBe('');
    const bad = { ...DEFAULT_CONFIG, features: { ...DEFAULT_CONFIG.features, banner: banner({ startsAt: '2026-12-05T00:00:00.000Z', endsAt: '2026-12-01T00:00:00.000Z' }) } };
    expect(validateDraft(bad).some((e) => e.includes('bitmə'))).toBe(true);
  });
});

describe('ana səhifə fonu', () => {
  it('şəkil rejimi şəkilsiz standarta qayıdır, rənglər və qat məhdudlaşdırılır', () => {
    expect(normalizeConfig({ home: { hero: { mode: 'image', imageUrl: 'javascript:1' } } }).home.hero.mode).toBe('default');
    const g = normalizeConfig({ home: { hero: { mode: 'gradient', from: 'red', to: '#112233', overlay: 999 } } }).home.hero;
    expect(g.from).toBe(DEFAULT_CONFIG.home.hero.from);
    expect(g.to).toBe('#112233');
    expect(g.overlay).toBe(80);
  });
});

describe('kateqoriya, zəng, qeydiyyat, AI, şablon', () => {
  it('kateqoriya adı boşdursa standart qalır, naməlum rəng standarta düşür', () => {
    const c = normalizeConfig({ categories: { announcements: { umumi: { label: ' ', tone: 'pink' }, imtahan: { label: 'Sınaq', tone: 'danger' } } } });
    expect(c.categories.announcements.umumi).toEqual({ label: 'Ümumi', tone: 'brand' });
    expect(c.categories.announcements.imtahan).toEqual({ label: 'Sınaq', tone: 'danger' });
  });
  it('domenlər təmizlənir', () => {
    expect(normalizeConfig({ auth: { allowedDomains: ['@ADPK.edu.az', 'bad domain', 'adpk.edu.az'] } }).auth.allowedDomains).toEqual(['adpk.edu.az']);
  });
  it('AI: nümunə suallar məhdudlaşır, naməlum üslub standarta düşür', () => {
    const a = normalizeConfig({ ai: { name: 'Köməkçi', samples: ['a', ' ', 'b', 'c', 'd', 'e', 'f', 'g'], tone: 'rude' } }).ai;
    expect(a.samples).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(a.tone).toBe('default');
  });
  it('şablonlar: yalnız tanınan açarlar, naməlum yer tutucu səhv verir', () => {
    const c = normalizeConfig({ templates: { 'reply.title': '{sender} yazdı', 'evil.key': 'x' } });
    expect(c.templates).toEqual({ 'reply.title': '{sender} yazdı' });
    expect(fillTemplate('{sender}: {x}', { sender: 'Ay' })).toBe('Ay: {x}');
    expect(unknownPlaceholders('{sender} {foo}', ['sender'])).toEqual(['foo']);
    expect(validateDraft({ ...DEFAULT_CONFIG, templates: { 'reply.title': '{foo}' } }).length).toBe(1);
  });
  it('SEO: yalnız doldurulmuş səhifələr saxlanır', () => {
    const c = normalizeConfig({ seo: { pages: { home: { title: 'Ana', description: '', image: '' }, contact: {}, nope: { title: 'x' } } } });
    expect(Object.keys(c.seo.pages)).toEqual(['home']);
  });
});
