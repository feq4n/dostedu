import { L, useLang } from '@/lib/lang';
import { useRef, useState } from 'react';
import { ImageUp, Plus, RotateCcw } from 'lucide-react';
import { Button, ErrorBanner, SelectField, TextField, CheckField } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { DEFAULT_ORG_NAME, SOCIAL_KEYS, SOCIAL_PLATFORMS, type BrandingConfig, type LogoShape, type SocialLink, type SocialPlatform } from '@/lib/siteConfig';
import { uploadSiteAsset } from '@/services/siteConfig';
import { friendlyError } from '@/utils/errors';
import { PHOTO_ACCEPT } from '@/utils/upload';
import { moveItem, newId, Panel, RowActions, selectCls, type TabProps } from './shared';

export function ImagePicker({ label, url, fallback, onUrl, previewClass, resetLabel = L("Standart", "Әдепкі", "Default") }: { label: string; url: string; fallback: string; onUrl: (u: string) => void; previewClass: string; resetLabel?: string }) {
  useLang();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const toast = useToast();
  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true); setErr('');
    try { const r = await uploadSiteAsset(f); onUrl(r.url); toast.success(L('Şəkil yükləndi. Saxlamaq üçün “Yadda saxla” düyməsinə basın.', 'Сурет жүктелді. Сақтау үшін «Сақтау» түймесін басыңыз.', 'Image uploaded. Press “Save” to keep the change.')); }
    catch (e) { setErr(friendlyError(e)); } finally { setBusy(false); if (ref.current) ref.current.value = ''; }
  };
  return (
    <div className="grid gap-2">
      <p className="text-sm font-semibold">{label}</p>
      <div className="flex items-center gap-3">
        {url || fallback
          ? <img src={url || fallback} alt="" className={`${previewClass} rounded-lg border border-line bg-white object-contain`} />
          : <span aria-hidden className={`${previewClass} rounded-lg border border-dashed border-line`} />}
        <input ref={ref} type="file" accept={PHOTO_ACCEPT} className="sr-only" aria-label={L(`${label}: fayl seç`, `${label}: файл таңдау`, `${label}: choose file`)} onChange={(e) => void pick(e.target.files?.[0])} />
        <Button variant="secondary" loading={busy} onClick={() => ref.current?.click()}><ImageUp className="size-4" aria-hidden />{L("Yüklə", "Жүктеу", "Upload")}</Button>
        {url && <Button variant="ghost" onClick={() => onUrl('')}><RotateCcw className="size-4" aria-hidden />{resetLabel}</Button>}
      </div>
      <p className="text-xs text-muted">{L("JPG, PNG və ya WEBP, ən çox 2 MB.", "JPG, PNG немесе WEBP, ең көбі 2 МБ.", "JPG, PNG, or WEBP; 2 MB maximum.")}</p>
      {err && <ErrorBanner>{err}</ErrorBanner>}
    </div>
  );
}

export function BrandTab({ draft, update }: TabProps) {
  useLang();
  useLang();
  const b = draft.branding;
  const set = (p: Partial<BrandingConfig>) => update((d) => ({ ...d, branding: { ...d.branding, ...p } }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={L("Loqo və ikon", "Логотип пен белгіше", "Logo and icon")}>
        <ImagePicker label={L("Loqo", "Логотип", "Logo")} url={b.logoUrl} fallback="/logo-profile.png" onUrl={(u) => set({ logoUrl: u })} previewClass="size-16" />
        <ImagePicker label={L("Brauzer ikonu (favicon)", "Браузер белгішесі (favicon)", "Browser icon (favicon)")} url={b.faviconUrl} fallback="/favicon-32.png" onUrl={(u) => set({ faviconUrl: u })} previewClass="size-10" />
        <SelectField label={L("Loqonun forması", "Логотип пішіні", "Logo shape")} value={b.logoShape} onChange={(e) => set({ logoShape: e.target.value as LogoShape })}>
          <option value="round">{L("Dairəvi", "Дөңгелек", "Circular")}</option><option value="square">{L("Kvadrat (yumşaq künclər)", "Шаршы (дөңгелек бұрыштар)", "Square (rounded corners)")}</option><option value="none">{L("Loqo göstərilməsin", "Логотип көрсетілмесін", "Hide logo")}</option>
        </SelectField>
        <CheckField label={L("Loqonun yanında saytın adı göstərilsin", "Логотип жанында сайт атауы көрсетілсін", "Show the site name beside the logo")} checked={b.showSiteName} onChange={(e) => set({ showSiteName: e.target.checked })} />
        <p className="text-xs text-muted">{L("PWA ikonu (ana ekrana əlavə) və paylaşım şəkli (og-image) quraşdırma faylları olduğundan burada dəyişmir.", "PWA белгішесі (негізгі экранға қосу) және бөлісу суреті (og-image) орнату файлдары болғандықтан, мұнда өзгертілмейді.", "The PWA icon (add to home screen) and sharing image (og-image) are installation assets and cannot be changed here.")}</p>
      </Panel>
      <Panel title={L("Qurum", "Мекеме", "Institution")}>
        <TextField label={L("Qurumun adı", "Мекеме атауы", "Institution name")} maxLength={120} placeholder={DEFAULT_ORG_NAME} value={b.orgName} onChange={(e) => set({ orgName: e.target.value })} hint={L("Ana səhifə, footer və giriş səhifələrində göstərilir. Boş = standart.", "Басты бетте, төменгі бөлікте және кіру бетінде көрсетіледі. Бос болса = әдепкі мән.", "Shown on the home page, footer, and login page. Blank = default.")} />
        <TextField label={L("Yuxarı zolağın mətni", "Жоғарғы жолақ мәтіні", "Top strip text")} maxLength={160} placeholder={`${b.orgName || DEFAULT_ORG_NAME} · ${L('DostEdu platforması', 'DostEdu платформасы', 'DostEdu platform')}`} value={b.topStripText} onChange={(e) => set({ topStripText: e.target.value })} />
      </Panel>
      <div className="lg:col-span-2">
        <Panel title={L("Sosial şəbəkələr", "Әлеуметтік желілер", "Social networks")} text={L("Footer-də, Əlaqə səhifəsində və texniki iş səhifəsində göstərilir. Keçid https:// ilə başlamalıdır (məs. https://instagram.com/adpk, https://t.me/kanal). Ən çox 8.", "Төменгі бөлікте, Байланыс бетінде және техникалық қызмет бетінде көрсетіледі. Сілтеме https:// арқылы басталуы керек. Ең көбі 8.", "Shown in the footer, Contact page, and maintenance page. Links must start with https://. Maximum 8.")}>
          <ul className="grid gap-3">
            {b.social.map((s, i) => {
              const bad = !/^https:\/\/[^\s\\]+$/.test(s.url.trim());
              const patch = (p: Partial<SocialLink>) => set({ social: b.social.map((x, j) => (j === i ? { ...x, ...p } : x)) });
              return (
                <li key={s.id} className="grid gap-3 rounded-xl border border-line bg-surface-2/50 p-3 md:grid-cols-[11rem_1fr_auto_auto] md:items-start">
                  <select aria-label={L(`Şəbəkə ${i + 1}: növ`, `Желі ${i + 1}: түрі`, `Network ${i + 1}: type`)} value={s.platform} onChange={(e) => patch({ platform: e.target.value as SocialPlatform })} className={selectCls}>
                    {SOCIAL_KEYS.map((k) => <option key={k} value={k}>{SOCIAL_PLATFORMS[k]}</option>)}
                  </select>
                  <div>
                    <input aria-label={L(`Şəbəkə ${i + 1}: keçid`, `Желі ${i + 1}: сілтеме`, `Network ${i + 1}: link`)} value={s.url} maxLength={300} placeholder="https://…" onChange={(e) => patch({ url: e.target.value })} className={`${selectCls} ${bad ? 'border-danger' : ''}`} />
                    {bad && <p role="alert" className="mt-1 text-xs font-semibold text-danger">{L("https:// ilə başlamalıdır", "https:// арқылы басталуы керек", "Must start with https://")}</p>}
                  </div>
                  <CheckField label={L("Göstər", "Көрсету", "Show")} checked={s.visible} onChange={(e) => patch({ visible: e.target.checked })} />
                  <RowActions name={SOCIAL_PLATFORMS[s.platform]} first={i === 0} last={i === b.social.length - 1}
                    onUp={() => set({ social: moveItem(b.social, i, -1) })} onDown={() => set({ social: moveItem(b.social, i, 1) })} onRemove={() => set({ social: b.social.filter((_, j) => j !== i) })} />
                </li>
              );
            })}
          </ul>
          <div><Button variant="secondary" disabled={b.social.length >= 8} onClick={() => set({ social: [...b.social, { id: newId('s'), platform: 'instagram', url: 'https://', visible: true }] })}><Plus className="size-4" aria-hidden />{L("Şəbəkə əlavə et", "Желі қосу", "Add network")}</Button></div>
        </Panel>
      </div>
    </div>
  );
}
