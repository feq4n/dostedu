import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { isConfigured, supabase } from '@/lib/supabase';
import { DEFAULT_ORG_NAME, CONFIG_KEYS, CONFIG_KEY_LABELS, DEFAULT_CONFIG, DEFAULT_NAV, changedKeys, configToRows, normalizeConfig, type CatTone, type ConfigKey, type NavItem, type SiteConfig } from '@/lib/siteConfig';
import { ALLOWED_EMAIL_DOMAINS } from '@/config/site';
import type { AnnouncementCategory, EventCategory } from '@/types';
import { announcementCategories, eventCategories } from '@/utils/labels';
import { BOOT_KEY, bootPayload } from '@/lib/themeCss';
import { fillVars, TEXT_DEFAULTS } from '@/config/texts';
import { EXTRA_AZ, TRANSLATIONS } from '@/config/textsI18n';
import { useLang } from '@/lib/lang';
import { resolveCategoryLabel } from '@/lib/categoryLabels';
import type { DiffItem } from '@/lib/configDiff';

/** Fərq kitabxanası admin səhifələrində lazım olur: əsas bundle-a düşməsin deyə tələb olunanda yüklənir. */
const diffConfig = async (a: SiteConfig, b: SiteConfig): Promise<DiffItem[]> => (await import('@/lib/configDiff')).diffConfig(a, b);
import { isUuid, need, unwrap } from './db';
import { removeStoredFile, uploadFile } from './files';
import { checkPhotoFile } from '@/utils/upload';

/**
 * Sayt tənzimləmələrinin paylaşılan yaddaşı: bir dəfə yüklənir, admin saxlayanda yenilənir.
 * `setPreviewConfig` admin panelində qaralamanı saxlamadan bütün saytda canlı göstərir (saxlanılmış dəyər toxunulmaz qalır).
 */
let saved: SiteConfig = DEFAULT_CONFIG;
let preview: SiteConfig | null = null;
let loaded = false;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const getSiteConfig = (): SiteConfig => preview ?? saved;
export const getSavedConfig = (): SiteConfig => saved;

export function setPreviewConfig(c: SiteConfig | null) { preview = c; emit(); }

function writeBootCache(c: SiteConfig) {
  try { localStorage.setItem(BOOT_KEY, JSON.stringify(bootPayload(c))); } catch { /* məxfi rejim */ }
}

export function loadSiteConfig(force = false): Promise<void> {
  if (!force && (loaded || inflight)) return inflight ?? Promise.resolve();
  inflight = (async () => {
    if (!isConfigured) return;
    const rows = unwrap(await supabase.from('site_config').select('key, value')) as { key: string; value: unknown }[];
    const raw: Partial<Record<ConfigKey, unknown>> = {};
    for (const r of rows) if ((CONFIG_KEYS as string[]).includes(r.key)) raw[r.key as ConfigKey] = r.value;
    saved = normalizeConfig(raw);
    loaded = true;
    writeBootCache(saved);
    emit();
  })().catch(() => { /* cədvəl yoxdur / şəbəkə xətası: standartla davam */ }).finally(() => { inflight = null; });
  return inflight;
}

/** Saxlamadan əvvəlki tam konfiqurasiyanı tarixçəyə yazır (geri qaytarmaq üçün). Uğursuzluq saxlamanı bloklamır, amma nəticə qaytarılır. */
async function recordHistory(prev: SiteConfig, keys: ConfigKey[], note: string): Promise<boolean> {
  try {
    const { error } = await supabase.from('site_config_history').insert({ note: note.trim().slice(0, 200), changed_keys: keys, snapshot: configToRows(prev) });
    return !error;
  } catch { return false; }
}

/**
 * Yalnız dəyişən açarları yazır (əvvəl yenilə, sətir yoxdursa əlavə et: `key` sütununa UPDATE icazəsi yoxdur).
 * Yazmazdan əvvəl köhnə versiya tarixçəyə düşür. Qaytarılan `historySaved === false` tarixçənin yazılmadığını bildirir.
 */
export async function saveSiteConfig(next: SiteConfig, note = ''): Promise<{ historySaved: boolean }> {
  need();
  const clean = normalizeConfig(configToRows(next));
  const keys = changedKeys(saved, clean);
  const rows = configToRows(clean);
  const historySaved = keys.length ? await recordHistory(saved, keys, note) : true;
  for (const key of keys) {
    const value = rows[key];
    const updated = unwrap(await supabase.from('site_config').update({ value }).eq('key', key).select('key')) as unknown[] | null;
    if (!updated?.length) unwrap(await supabase.from('site_config').insert({ key, value }));
  }
  saved = clean;
  loaded = true;
  preview = null;
  writeBootCache(saved);
  emit();
  return { historySaved };
}

export interface ConfigVersion {
  id: string; createdAt: string; note: string; changedKeys: ConfigKey[];
  /** Saxlamanı edən adminin id-si (hesab silinibsə null). */
  createdBy: string | null;
  /** “Ad Soyad”, yoxsa e-poçt; məlum deyilsə “Naməlum”. */
  author: string;
}

/** Admin id-lərini “Ad Soyad”a çevirir. Axtarış uğursuz olsa boş xəritə qaytarılır (müəllif “Naməlum” qalır, siyahı yenə də göstərilir). */
async function actorNames(raw: (string | null)[]): Promise<Map<string, string>> {
  const ids = [...new Set(raw.filter((x): x is string => !!x))];
  const names = new Map<string, string>();
  if (!ids.length) return names;
  try {
    const people = unwrap(await supabase.from('profiles').select('id, first_name, last_name, email').in('id', ids)) as { id: string; first_name: string; last_name: string; email: string }[] | null;
    for (const p of people ?? []) names.set(p.id, `${p.first_name} ${p.last_name}`.trim() || p.email);
  } catch { /* ad göstərilmir */ }
  return names;
}

/** Son versiyalar (yeni → köhnə). Cədvəl yoxdursa və ya icazə yoxdursa xəta atır: admin bunu görməlidir. */
export async function listConfigHistory(): Promise<ConfigVersion[]> {
  need();
  const rows = unwrap(await supabase.from('site_config_history').select('id, created_at, created_by, note, changed_keys').order('created_at', { ascending: false }).limit(30)) as
    { id: string; created_at: string; created_by: string | null; note: string; changed_keys: string[] }[] | null;
  const list = rows ?? [];
  const names = await actorNames(list.map((r) => r.created_by));
  return list.map((r) => ({
    id: r.id, createdAt: r.created_at, note: r.note,
    changedKeys: (r.changed_keys ?? []).filter((k): k is ConfigKey => (CONFIG_KEYS as string[]).includes(k)),
    createdBy: r.created_by, author: (r.created_by && names.get(r.created_by)) || 'Naməlum',
  }));
}

/** Versiyanın snapshot-ı: həmin saxlamadan ƏVVƏLKİ tam konfiqurasiya. */
export async function getVersionSnapshot(id: string): Promise<SiteConfig> {
  need();
  const rows = unwrap(await supabase.from('site_config_history').select('snapshot').eq('id', id).limit(1)) as { snapshot: unknown }[] | null;
  const snap = rows?.[0]?.snapshot;
  if (!snap || typeof snap !== 'object') throw new Error('history-not-found');
  return normalizeConfig(snap as Partial<Record<ConfigKey, unknown>>);
}

/** Bu versiyaya qayıtsaq nə dəyişər: hazırkı saxlanılmış vəziyyət → versiyanın snapshot-ı. */
export async function diffRestore(id: string): Promise<DiffItem[]> {
  return diffConfig(getSavedConfig(), await getVersionSnapshot(id));
}

/**
 * Bu versiyanın yazıldığı saxlama nəyi dəyişdi: snapshot (əvvəl) → növbəti saxlamanın snapshot-ı;
 * növbəti yoxdursa (ən son versiya) hazırkı saxlanılmış vəziyyət.
 */
export async function diffForVersion(id: string, newerId: string | null): Promise<DiffItem[]> {
  const [before, after] = await Promise.all([getVersionSnapshot(id), newerId ? getVersionSnapshot(newerId) : Promise.resolve(getSavedConfig())]);
  return diffConfig(before, after);
}

/** İki vəziyyət arasındakı fərq: hər tərəf ya versiyanın snapshot-ı (həmin saxlamadan əvvəlki vəziyyət), ya da “current” (hazırkı saxlanılmış). */
export async function diffVersions(from: string, to: string): Promise<DiffItem[]> {
  const load = (id: string) => (id === 'current' ? Promise.resolve(getSavedConfig()) : getVersionSnapshot(id));
  const [a, b] = await Promise.all([load(from), load(to)]);
  return diffConfig(a, b);
}

/** Seçilmiş versiyanı bir addımda tətbiq edir; hazırkı vəziyyət də tarixçəyə düşür (geri qayıtmağı da geri almaq olar). */
export async function restoreConfigVersion(id: string, label: string, keys?: ConfigKey[]): Promise<{ historySaved: boolean }> {
  need();
  const snap = await getVersionSnapshot(id);
  if (!keys) return saveSiteConfig(snap, `Bərpa: ${label}`);
  // Seçmə bərpa: yalnız seçilmiş bölmələr köhnə versiyadan götürülür, qalanı hazırkı vəziyyətdə qalır.
  const old = configToRows(snap);
  const next = normalizeConfig({ ...configToRows(getSavedConfig()), ...Object.fromEntries(keys.map((k) => [k, old[k]])) } as Partial<Record<ConfigKey, unknown>>);
  return saveSiteConfig(next, `Bərpa (${keys.map((k) => CONFIG_KEY_LABELS[k]).join(', ')}): ${label}`);
}

/* ------------------------------ Məzmun əməliyyatları jurnalı ------------------------------ */

export type AuditAction = 'create' | 'update' | 'delete' | 'role';
export interface AuditEntry { id: string; createdAt: string; action: AuditAction; entity: string; summary: string; author: string }

/** Məzmun jurnalı (yeni → köhnə): bazadakı tətiklər yazır, yalnız admin oxuya bilir. */
export async function listAuditLog(limit = 200): Promise<AuditEntry[]> {
  need();
  const rows = unwrap(await supabase.from('admin_audit_log').select('id, created_at, actor_id, action, entity, summary').order('created_at', { ascending: false }).limit(limit)) as
    { id: number | string; created_at: string; actor_id: string | null; action: string; entity: string; summary: string }[] | null;
  const list = rows ?? [];
  const names = await actorNames(list.map((r) => r.actor_id));
  return list.map((r) => ({
    id: String(r.id), createdAt: r.created_at, entity: r.entity, summary: r.summary,
    action: (['create', 'update', 'delete', 'role'] as const).includes(r.action as AuditAction) ? (r.action as AuditAction) : 'update',
    author: (r.actor_id && names.get(r.actor_id)) || 'Naməlum',
  }));
}

/** Önizləmə linki: saxlanmamış qaralama 48 saatlıq müvəqqəti qeyd kimi yazılır, link ona aiddir (təxmin edilə bilməyən uuid). */
export async function createPreviewLink(draft: SiteConfig): Promise<string> {
  need();
  const snapshot = configToRows(normalizeConfig(configToRows(draft)));
  const rows = unwrap(await supabase.from('site_config_previews').insert({ snapshot }).select('id')) as { id: string }[] | null;
  const id = rows?.[0]?.id;
  if (!id) throw new Error('preview-failed');
  return `${window.location.origin}/?preview=${id}`;
}

/** Önizləmənin snapshot-ı (vaxtı bitibsə və ya id yanlışdırsa null). Ziyarətçilər də çağıra bilir: bazadakı funksiya yalnız id ilə oxuyur. */
export async function fetchPreviewConfig(id: string): Promise<SiteConfig | null> {
  if (!isConfigured || !isUuid(id)) return null;
  const snap = unwrap(await supabase.rpc('get_site_preview', { p_id: id })) as unknown;
  return snap && typeof snap === 'object' ? normalizeConfig(snap as Partial<Record<ConfigKey, unknown>>) : null;
}

/** Loqo/favicon üçün şəkil yükləyir; qaytarılan ictimai https ünvanı konfiqurasiyaya yazılır. */
export async function uploadSiteAsset(file: File): Promise<{ url: string; path: string }> {
  need();
  const c = await checkPhotoFile(file);
  const path = await uploadFile('site-assets', file, c.ext);
  const { data } = supabase.storage.from('site-assets').getPublicUrl(path);
  if (!data?.publicUrl) { await removeStoredFile('site-assets', path); throw new Error('upload-url-missing'); }
  return { url: data.publicUrl, path };
}

/** Köhnə şəkli təmizləyir (ünvandan yol çıxarılır; yad ünvan və xəta səssiz keçilir). */
export async function removeSiteAssetByUrl(url: string) {
  const m = /\/site-assets\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/.exec(url);
  if (m) await removeStoredFile('site-assets', m[1]);
}

/* ------------------------------ Hook-lar ------------------------------ */

/** Yalnız bazada SAXLANILMIŞ konfiqurasiya (admin qaralaması/önizləmə nəzərə alınmır). */
export function useSavedConfig(): SiteConfig {
  const v = useSyncExternalStore(subscribe, getSavedConfig, getSavedConfig);
  useEffect(() => { void loadSiteConfig(); }, []);
  return v;
}

export function useSiteConfig(): SiteConfig {
  const v = useSyncExternalStore(subscribe, getSiteConfig, getSiteConfig);
  useEffect(() => { void loadSiteConfig(); }, []);
  return v;
}

/**
 * Mətn çəkicisi. Azərbaycan dilində: admin dəyəri varsa o, yoxsa kod daxilindəki standart.
 * Qazax və ingilis dilində: daxili tərcümə (admin mətnləri yalnız Azərbaycan dilinə aiddir). `{ad}` yer tutucuları vars ilə doldurulur.
 */
export function useText(): (key: string, vars?: Record<string, string | number>) => string {
  const { texts } = useSiteConfig();
  const lang = useLang();
  return useCallback((key, vars) => {
    const translated: string | undefined = lang === 'az' ? undefined : TRANSLATIONS[lang][key];
    return fillVars(translated ?? texts[key] ?? TEXT_DEFAULTS[key] ?? EXTRA_AZ[key] ?? key, vars);
  }, [texts, lang]);
}

export const useCategories = () => useSiteConfig().categories;

/** Kateqoriya adları və badge rəngləri; KK/EN tərcümələri və standart adlar nəzərə alınır. */
export function useCategoryMaps() {
  const c = useSiteConfig().categories;
  const lang = useLang();
  return useMemo(() => {
    const labels = (g: Record<string, { label: string; i18n?: Partial<Record<'kk' | 'en', string>> }>, defaults: Record<string, { label: string }>, translated: Record<string, string>) =>
      Object.fromEntries(Object.entries(g).map(([k, v]) => [k, resolveCategoryLabel(v, defaults[k]?.label ?? v.label, translated[k], lang)])) as Record<string, string>;
    return {
      announcements: labels(c.announcements, DEFAULT_CONFIG.categories.announcements, announcementCategories) as Record<AnnouncementCategory, string>,
      events: labels(c.events, DEFAULT_CONFIG.categories.events, eventCategories) as Record<EventCategory, string>,
      announcementTone: (k: AnnouncementCategory): CatTone => c.announcements[k]?.tone ?? 'brand',
      eventTone: (k: EventCategory): CatTone => c.events[k]?.tone ?? 'neutral',
    };
  }, [c, lang]);
}

/** Qeydiyyat qaydaları: admin domen siyahısı boşdursa env (VITE_ALLOWED_EMAIL_DOMAINS) qüvvədədir. */
export function useAuthRules() {
  const a = useSiteConfig().auth;
  return { allowedDomains: a.allowedDomains.length ? a.allowedDomains : ALLOWED_EMAIL_DOMAINS };
}

export const useThemeConfig = () => useSiteConfig().theme;
export const useFeatures = () => useSiteConfig().features;
export const useHomeConfig = () => useSiteConfig().home;

/** Menyu: Azərbaycan dilindən başqa dildə yalnız standart adı dəyişdirilməmiş elementlər tərcümə olunur. */
export function useNavItems(): NavItem[] {
  const nav = useSiteConfig().nav;
  const lang = useLang();
  return useMemo(() => {
    if (lang === 'az') return nav;
    const dict = TRANSLATIONS[lang];
    return nav.map((n) => {
      const def = DEFAULT_NAV.find((d) => d.id === n.id);
      const translated: string | undefined = dict[`nav.${n.id}`];
      return def && def.label === n.label && translated ? { ...n, label: translated } : n;
    });
  }, [nav, lang]);
}

/** Brend: qurumun adı və loqo qaydaları. */
export function useBranding() {
  const b = useSiteConfig().branding;
  const orgName = b.orgName || DEFAULT_ORG_NAME;
  return { ...b, orgName, topStripText: b.topStripText || `${orgName} · DostEdu platforması` };
}
