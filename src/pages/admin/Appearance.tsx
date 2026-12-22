import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link2, Save, Undo2 } from 'lucide-react';
import { useToast } from '@/components/Toast';
import { Badge, Button, ErrorBanner, PageHeader } from '@/components/ui';
import { useSeo } from '@/hooks/useSeo';
import { L, useLang } from '@/lib/lang';
import { isConfigured } from '@/lib/supabase';
import { changedKeys, configToRows, normalizeConfig, validateDraft, type ConfigKey, type SiteConfig } from '@/lib/siteConfig';
import { createPreviewLink, removeSiteAssetByUrl, restoreConfigVersion, saveSiteConfig, setPreviewConfig, useSavedConfig, type ConfigVersion } from '@/services/siteConfig';
import { formatDateTime } from '@/utils/format';
import { friendlyError } from '@/utils/errors';
import { AdvancedTab } from './appearance/AdvancedTab';
import { AiTab } from './appearance/AiTab';
import { AuthTab } from './appearance/AuthTab';
import { ContentTab } from './appearance/ContentTab';
import { HistoryTab } from './appearance/HistoryTab';
import { NotifyTab } from './appearance/NotifyTab';
import { SeoTab } from './appearance/SeoTab';
import { BrandTab } from './appearance/BrandTab';
import { ColorsTab } from './appearance/ColorsTab';
import { FeaturesTab } from './appearance/FeaturesTab';
import { HomeTab } from './appearance/HomeTab';
import { LookTab } from './appearance/LookTab';
import { NavTab } from './appearance/NavTab';
import { TextsTab } from './appearance/TextsTab';

const getTabs = () => [
  { id: 'colors', label: L('Rənglər', 'Түстер', 'Colors') }, { id: 'look', label: L('Şrift və forma', 'Қаріп пен пішін', 'Typography & shape') }, { id: 'texts', label: L('Mətnlər', 'Мәтіндер', 'Texts') }, { id: 'nav', label: L('Menyu', 'Мәзір', 'Menu') },
  { id: 'home', label: L('Ana səhifə', 'Басты бет', 'Home page') }, { id: 'features', label: L('Funksiyalar', 'Мүмкіндіктер', 'Features') }, { id: 'brand', label: L('Brend', 'Бренд', 'Brand') },
  { id: 'seo', label: 'SEO' }, { id: 'content', label: L('Kateqoriya və zəng', 'Санаттар мен қоңырау', 'Categories & call') }, { id: 'auth', label: L('Qeydiyyat', 'Тіркелу', 'Registration') }, { id: 'notify', label: L('Bildirişlər', 'Хабарландырулар', 'Notifications') }, { id: 'ai', label: 'DostEdu AI' },
  { id: 'advanced', label: L('CSS və ehtiyat', 'CSS және сақтық көшірме', 'CSS & backup') }, { id: 'history', label: L('Tarixçə', 'Тарих', 'History') },
] as const;
type TabId = ReturnType<typeof getTabs>[number]['id'];

const sig = (c: SiteConfig) => JSON.stringify(configToRows(c));

export default function AdminAppearance() {
  useLang();
  const TABS = getTabs();
  useSeo(L('Görünüş və tənzimləmələr (admin)', 'Көрініс пен баптаулар (admin)', 'Appearance & settings (admin)'), undefined, { noindex: true });
  const toast = useToast();
  const saved = useSavedConfig();
  const [draft, setDraft] = useState<SiteConfig>(saved);
  const touched = useRef(false);
  const [tab, setTab] = useState<TabId>('colors');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [linking, setLinking] = useState(false);

  useEffect(() => { if (!touched.current) setDraft(saved); }, [saved]);

  const update = useCallback((fn: (d: SiteConfig) => SiteConfig) => { touched.current = true; setDraft(fn); }, []);
  const setDraftAll = useCallback((c: SiteConfig) => { touched.current = true; setDraft(c); }, []);

  const dirty = sig(draft) !== sig(saved);
  const errors = useMemo(() => validateDraft(draft), [draft]);
  // Önizləmə: təmizlənmiş qaralama bütün saytda canlı görünür; admin səhifədən çıxanda və ya saxlayanda söndürülür.
  const preview = useMemo(() => normalizeConfig(configToRows(draft)), [draft]);
  useEffect(() => { setPreviewConfig(dirty ? preview : null); }, [dirty, preview]);
  useEffect(() => () => setPreviewConfig(null), []);

  const save = async () => {
    setErr('');
    if (errors.length) { setErr(errors[0]); return; }
    setSaving(true);
    const before = saved.branding;
    try {
      const { historySaved } = await saveSiteConfig(draft, note);
      setNote('');
      touched.current = false;
      const now = normalizeConfig(configToRows(draft)).branding;
      for (const u of [before.logoUrl, before.faviconUrl]) if (u && u !== now.logoUrl && u !== now.faviconUrl) void removeSiteAssetByUrl(u);
      toast.success(historySaved ? L('Tənzimləmələr saxlanıldı və saytda tətbiq olundu', 'Баптаулар сақталып, сайтта қолданылды', 'Settings saved and applied to the site') : L('Saxlanıldı, lakin köhnə versiya tarixçəyə yazılmadı (20261129000002 miqrasiyası tətbiq olunubmu?)', 'Сақталды, бірақ алдыңғы нұсқа тарихқа жазылмады (20261129000002 миграциясы қолданылды ма?)', 'Saved, but the previous version was not added to history (has migration 20261129000002 been applied?)'));
    } catch (e) { setErr(friendlyError(e)); } finally { setSaving(false); }
  };
  const restore = async (v: ConfigVersion, keys?: ConfigKey[]) => {
    touched.current = false;
    const { historySaved } = await restoreConfigVersion(v.id, formatDateTime(v.createdAt), keys);
    toast.success(historySaved ? L('Köhnə versiya bərpa olundu', 'Ескі нұсқа қалпына келтірілді', 'Previous version restored') : L('Bərpa olundu, lakin hazırkı vəziyyət tarixçəyə yazılmadı', 'Қалпына келтірілді, бірақ ағымдағы күй тарихқа жазылмады', 'Restored, but the current state was not added to history'));
  };
  const makePreviewLink = async () => {
    setErr('');
    if (errors.length) { setErr(errors[0]); return; }
    setLinking(true);
    try {
      const url = await createPreviewLink(draft);
      setPreviewUrl(url);
      try { await navigator.clipboard.writeText(url); toast.success(L('Önizləmə linki kopyalandı (48 saat qüvvədədir)', 'Алдын ала қарау сілтемесі көшірілді (48 сағат жарамды)', 'Preview link copied (valid for 48 hours)')); } catch { toast.success(L('Önizləmə linki hazırdır, aşağıdan kopyalayın', 'Алдын ала қарау сілтемесі дайын, төменнен көшіріңіз', 'Preview link is ready; copy it below')); }
    } catch (e) { setErr(friendlyError(e)); } finally { setLinking(false); }
  };
  const discard = () => { touched.current = false; setDraft(saved); setErr(''); };

  const tabProps = { draft, update };
  return (
    <>
      <PageHeader title={L('Görünüş və tənzimləmələr', 'Көрініс пен баптаулар', 'Appearance & settings')} text={L('Saytın rəngləri, şriftləri, mətnləri, menyusu, ana səhifəsi və funksiyaları buradan idarə olunur. Dəyişikliklər saxlamazdan əvvəl bütün saytda canlı göstərilir.', 'Сайттың түстерін, қаріптерін, мәтіндерін, мәзірін, басты бетін және мүмкіндіктерін осы жерден басқарыңыз. Өзгерістер сақтамас бұрын бүкіл сайтта бірден көрсетіледі.', 'Manage the site’s colors, typography, texts, menu, home page and features here. Changes are previewed across the site before saving.')} />
      <div className="sticky top-12 z-20 -mx-1 mb-5 grid gap-2 rounded-xl border border-line bg-surface/95 p-3 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            {dirty ? <Badge tone="warn">{L('Saxlanılmamış dəyişikliklər', 'Сақталмаған өзгерістер', 'Unsaved changes')}: {changedKeys(saved, preview).length || 1} {L('bölmə', 'бөлім', 'sections')}</Badge> : <Badge tone="success">{L('Hamısı saxlanılıb', 'Барлығы сақталды', 'All changes saved')}</Badge>}
            {!isConfigured && <Badge>{L('Baza qoşulmayıb: yalnız önizləmə', 'Дерекқор қосылмаған: тек алдын ала қарау', 'Database not connected: preview only')}</Badge>}
          </div>
          <div className="flex flex-wrap gap-2">
            <input aria-label={L('Dəyişiklik qeydi (ixtiyari)', 'Өзгеріс туралы ескертпе (міндетті емес)', 'Change note (optional)')} value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder={L('Qeyd (məs. qəbul elanı əlavə olundu)', 'Ескертпе (мысалы, қабылдау хабарландыруы қосылды)', 'Note (e.g. admission announcement added)')} className="min-h-9 w-56 rounded-lg border border-field-line bg-field px-3 text-sm" />
            <Button variant="secondary" size="sm" onClick={() => void makePreviewLink()} loading={linking} disabled={!dirty || saving || !isConfigured}><Link2 className="size-4" aria-hidden />{L('Önizləmə linki', 'Алдын ала қарау сілтемесі', 'Preview link')}</Button>
            <Button variant="secondary" size="sm" onClick={discard} disabled={!dirty || saving}><Undo2 className="size-4" aria-hidden />{L('Ləğv et', 'Болдырмау', 'Discard')}</Button>
            <Button size="sm" onClick={() => void save()} loading={saving} disabled={!dirty}><Save className="size-4" aria-hidden />{L('Yadda saxla', 'Сақтау', 'Save')}</Button>
          </div>
        </div>
        {previewUrl && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <input readOnly aria-label={L('Önizləmə linki', 'Алдын ала қарау сілтемесі', 'Preview link')} value={previewUrl} onFocus={(e) => e.currentTarget.select()} className="min-h-9 min-w-0 flex-1 rounded-lg border border-field-line bg-field px-3 text-sm" />
            <span className="text-xs text-muted">{L('Linki açan şəxs saxlanmamış dəyişiklikləri görür (48 saat). Sonrakı dəyişikliklər üçün yeni link yaradın.', 'Сілтемені ашқан адам сақталмаған өзгерістерді 48 сағат бойы көреді. Кейінгі өзгерістер үшін жаңа сілтеме жасаңыз.', 'Anyone opening this link can view unsaved changes for 48 hours. Create a new link for later changes.')}</span>
          </div>
        )}
        {err && <ErrorBanner>{err}</ErrorBanner>}
        {!err && dirty && errors.length > 0 && <p role="alert" className="text-sm font-semibold text-danger">{errors[0]}{errors.length > 1 ? ` (+${errors.length - 1})` : ''}</p>}
      </div>

      <div role="tablist" aria-label={L('Tənzimləmə bölmələri', 'Баптау бөлімдері', 'Settings sections')} className="no-scrollbar mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} onClick={() => setTab(t.id)}
            className={`-mb-px min-h-11 shrink-0 border-b-2 px-4 text-sm font-semibold transition ${tab === t.id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}>{t.label}</button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'colors' && <ColorsTab {...tabProps} />}
        {tab === 'look' && <LookTab {...tabProps} />}
        {tab === 'texts' && <TextsTab {...tabProps} />}
        {tab === 'nav' && <NavTab {...tabProps} />}
        {tab === 'home' && <HomeTab {...tabProps} />}
        {tab === 'features' && <FeaturesTab {...tabProps} />}
        {tab === 'brand' && <BrandTab {...tabProps} />}
        {tab === 'seo' && <SeoTab {...tabProps} />}
        {tab === 'content' && <ContentTab {...tabProps} />}
        {tab === 'auth' && <AuthTab {...tabProps} />}
        {tab === 'notify' && <NotifyTab {...tabProps} />}
        {tab === 'ai' && <AiTab {...tabProps} />}
        {tab === 'advanced' && <AdvancedTab {...tabProps} setDraftAll={setDraftAll} />}
        {tab === 'history' && <HistoryTab dirty={dirty} restore={restore} />}
      </div>
    </>
  );
}
