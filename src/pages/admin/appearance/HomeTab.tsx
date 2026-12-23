import { tl } from '@/lib/adminLabels';
import { L, useLang } from '@/lib/lang';
import { Plus, RotateCcw } from 'lucide-react';
import { Button, CheckField, SelectField, TextField } from '@/components/ui';
import { mix, readableOn } from '@/lib/color';
import { DEFAULT_HERO, DEFAULT_QUICK_LINKS, HOME_SECTION_LABELS, ICON_NAMES, isSafeUrl, type HeroBgConfig, type HeroMode, type HomeConfig, type IconName, type QuickLink } from '@/lib/siteConfig';
import { ImagePicker } from './BrandTab';
import { ColorInput, moveItem, newId, Panel, RowActions, selectCls, type TabProps } from './shared';

export function HomeTab({ draft, update }: TabProps) {
  useLang();
  const h = draft.home;
  const set = (p: Partial<HomeConfig>) => update((d) => ({ ...d, home: { ...d.home, ...p } }));
  const setHero = (p: Partial<HeroBgConfig>) => set({ hero: { ...h.hero, ...p } });
  const setQuick = (fn: (q: QuickLink[]) => QuickLink[]) => set({ quickLinks: fn(h.quickLinks) });
  const patchQuick = (i: number, p: Partial<QuickLink>) => setQuick((q) => q.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const setCount = (k: keyof HomeConfig['counts'], v: string) => set({ counts: { ...h.counts, [k]: Math.min(12, Math.max(1, Math.round(Number(v)) || 1)) } });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={L("Bölmələrin sırası", "Бөлімдердің реті", "Section order")} text={L("Ana səhifədəki bölmələri yuxarı-aşağı sürüşdürün və ya gizlədin.", "Басты бет бөлімдерінің ретін өзгертіңіз немесе оларды жасырыңыз.", "Reorder or hide sections on the home page.")}>
        <ul className="grid gap-2">
          {h.sections.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 p-3">
              <span className="min-w-0 flex-1 text-sm font-semibold">{tl(HOME_SECTION_LABELS[s.id])}</span>
              <CheckField label={L("Göstər", "Көрсету", "Show")} checked={s.visible} onChange={(e) => set({ sections: h.sections.map((x, j) => (j === i ? { ...x, visible: e.target.checked } : x)) })} />
              <RowActions name={tl(HOME_SECTION_LABELS[s.id])} first={i === 0} last={i === h.sections.length - 1}
                onUp={() => set({ sections: moveItem(h.sections, i, -1) })} onDown={() => set({ sections: moveItem(h.sections, i, 1) })} />
            </li>
          ))}
        </ul>
      </Panel>

      <div className="grid h-fit gap-6">
        <Panel title={L("Giriş bölməsi", "Басты экран", "Hero section")}>
          <CheckField label={L("Qurum adı ilə nişan göstərilsin", "Мекеме атауы бар белгі көрсетілсін", "Show institution name badge")} checked={h.showInstitutionChip} onChange={(e) => set({ showInstitutionChip: e.target.checked })} />
          <CheckField label={L("Say göstəriciləri (material, tədbir sayı) göstərilsin", "Сандық көрсеткіштер көрсетілсін", "Show statistics")} checked={h.showStats} onChange={(e) => set({ showStats: e.target.checked })} />
        </Panel>
        <Panel title={L("Giriş bölməsinin fonu", "Басты экран фоны", "Hero background")} text={L("Standart fon, öz şəkliniz və ya iki rəngli gradient. Mətn rəngi fona görə avtomatik seçilir (şəkildə tünd qat əlavə olunur).", "Әдепкі фонды, өз суретіңізді немесе екі түсті градиентті таңдаңыз. Мәтін түсі фонға қарай автоматты таңдалады (суретке күңгірт қабат қосылады).", "Choose the default background, your own image, or a two-color gradient. Text color is selected automatically for contrast (an overlay is added to images).") }>
          <SelectField label={L("Fon növü", "Фон түрі", "Background type")} value={h.hero.mode} onChange={(e) => setHero({ mode: e.target.value as HeroMode })}>
            <option value="default">{L("Standart", "Әдепкі", "Default")}</option><option value="image">{L("Şəkil", "Сурет", "Image")}</option><option value="gradient">{L("Gradient", "Градиент", "Gradient")}</option>
          </SelectField>
          {h.hero.mode === 'image' && (
            <>
              <ImagePicker label={L("Fon şəkli", "Фон суреті", "Background image")} url={h.hero.imageUrl} fallback="" resetLabel={L("Sil", "Жою", "Remove")} previewClass="h-20 w-36" onUrl={(u) => setHero({ imageUrl: u })} />
              <label className="grid gap-1.5 text-sm font-semibold">{L("Tünd qatın qüvvəsi", "Қараңғы қабаттың қарқындылығы", "Overlay strength")}: {h.hero.overlay}%
                <input type="range" min={0} max={80} step={5} value={h.hero.overlay} onChange={(e) => setHero({ overlay: Number(e.target.value) })} />
              </label>
              <p className="text-xs text-muted">{L("Geniş (ən az 1600 px) və mətnin oxunmasına mane olmayan şəkil seçin. Şəkil qarşısında yazı həmişə ağ göstərilir.", "Кең (кемінде 1600 px) және мәтінді оқуға кедергі келтірмейтін суретті таңдаңыз. Сурет үстіндегі мәтін әрқашан ақ түспен көрсетіледі.", "Choose a wide image (at least 1600 px) that keeps text readable. Text over the image is always white.")}</p>
            </>
          )}
          {h.hero.mode === 'gradient' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <ColorInput label={L("Başlanğıc rəngi", "Бастапқы түс", "Start color")} value={h.hero.from} onChange={(v) => setHero({ from: v })} />
                <ColorInput label={L("Son rəng", "Соңғы түс", "End color")} value={h.hero.to} onChange={(v) => setHero({ to: v })} />
              </div>
              <TextField label={L("Bucaq (dərəcə)", "Бұрыш (градус)", "Angle (degrees)")} type="number" min={0} max={360} value={h.hero.angle} onChange={(e) => setHero({ angle: Math.min(360, Math.max(0, Math.round(Number(e.target.value)) || 0)) })} />
              <div aria-hidden className="grid h-20 place-items-center rounded-xl border border-line text-lg font-extrabold" style={{ backgroundImage: `linear-gradient(${h.hero.angle}deg, ${h.hero.from}, ${h.hero.to})`, color: readableOn(mix(h.hero.from, h.hero.to, 0.5)) }}>{L("Giriş bölməsi", "Басты экран", "Hero section")}</div>
              <div><Button variant="ghost" onClick={() => setHero({ from: DEFAULT_HERO.from, to: DEFAULT_HERO.to, angle: DEFAULT_HERO.angle })}><RotateCcw className="size-4" aria-hidden />{L("Standart rənglər", "Әдепкі түстер", "Default colors")}</Button></div>
            </>
          )}
        </Panel>
        <Panel title={L("Hər bölmədə neçə element", "Әр бөлімдегі элементтер саны", "Items per section")} text={L("1 ilə 12 arasında.", "1 мен 12 аралығында.", "Between 1 and 12.")}>
          <div className="grid grid-cols-3 gap-3">
            <TextField label={L("Elanlar", "Хабарландырулар", "Announcements")} type="number" min={1} max={12} value={h.counts.announcements} onChange={(e) => setCount('announcements', e.target.value)} />
            <TextField label={L("Materiallar", "Материалдар", "Materials")} type="number" min={1} max={12} value={h.counts.materials} onChange={(e) => setCount('materials', e.target.value)} />
            <TextField label={L("Tədbirlər", "Іс-шаралар", "Events")} type="number" min={1} max={12} value={h.counts.events} onChange={(e) => setCount('events', e.target.value)} />
          </div>
        </Panel>
      </div>

      <div className="lg:col-span-2">
        <Panel title={L("Sürətli keçidlər", "Жылдам сілтемелер", "Quick links")} text={L("Ana səhifədəki kvadrat düymələr (ən çox 8). Keçid /ünvan və ya https:// ilə başlamalıdır.", "Басты беттегі шаршы түймелер (ең көбі 8). Сілтеме /мекенжай немесе https:// арқылы басталуы керек.", "Square buttons on the home page (maximum 8). Links must start with / or https://.")}>
          <ul className="grid gap-3">
            {h.quickLinks.map((q, i) => {
              const bad = !isSafeUrl(q.to.trim());
              return (
                <li key={q.id} className="grid gap-3 rounded-xl border border-line bg-surface-2/50 p-3 md:grid-cols-[1fr_1.2fr_1fr_9rem_auto] md:items-start">
                  <input aria-label={L(`Keçid ${i + 1}: başlıq`, `Сілтеме ${i + 1}: тақырып`, `Link ${i + 1}: title`)} value={q.title} maxLength={40} placeholder={L("Başlıq", "Тақырып", "Title")} onChange={(e) => patchQuick(i, { title: e.target.value })} className={selectCls} />
                  <input aria-label={L(`Keçid ${i + 1}: qısa izah`, `Сілтеме ${i + 1}: қысқаша түсініктеме`, `Link ${i + 1}: short description`)} value={q.text} maxLength={80} placeholder={L("Qısa izah (ixtiyari)", "Қысқаша түсініктеме (міндетті емес)", "Short description (optional)")} onChange={(e) => patchQuick(i, { text: e.target.value })} className={selectCls} />
                  <div>
                    <input aria-label={L(`Keçid ${i + 1}: ünvan`, `Сілтеме ${i + 1}: мекенжай`, `Link ${i + 1}: URL`)} value={q.to} maxLength={300} placeholder={L("/ünvan", "/мекенжай", "/path")} onChange={(e) => patchQuick(i, { to: e.target.value })} className={`${selectCls} ${bad ? 'border-danger' : ''}`} />
                    {bad && <p role="alert" className="mt-1 text-xs font-semibold text-danger">{L("/ və ya https:// ilə başlamalıdır", "/ немесе https:// арқылы басталуы керек", "Must start with / or https://")}</p>}
                  </div>
                  <select aria-label={L(`Keçid ${i + 1}: ikon`, `Сілтеме ${i + 1}: белгіше`, `Link ${i + 1}: icon`)} value={q.icon} onChange={(e) => patchQuick(i, { icon: e.target.value as IconName })} className={selectCls}>
                    {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <RowActions name={q.title || L(`Keçid ${i + 1}`, `Сілтеме ${i + 1}`, `Link ${i + 1}`)} first={i === 0} last={i === h.quickLinks.length - 1}
                    onUp={() => setQuick((l) => moveItem(l, i, -1))} onDown={() => setQuick((l) => moveItem(l, i, 1))} onRemove={() => setQuick((l) => l.filter((_, j) => j !== i))} />
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" disabled={h.quickLinks.length >= 8} onClick={() => setQuick((l) => [...l, { id: newId('q'), title: '', text: '', to: '/', icon: 'Link' }])}><Plus className="size-4" aria-hidden />{L("Keçid əlavə et", "Сілтеме қосу", "Add link")}</Button>
            <Button variant="ghost" onClick={() => setQuick(() => DEFAULT_QUICK_LINKS)}><RotateCcw className="size-4" aria-hidden />{L("Standartı bərpa et", "Әдепкіге қайтару", "Restore defaults")}</Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
