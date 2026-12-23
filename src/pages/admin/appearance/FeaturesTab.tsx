import { L, useLang } from '@/lib/lang';
import { Plus } from 'lucide-react';
import { Badge, Button, CheckField, SelectField, TextArea, TextField } from '@/components/ui';
import { BANNER_QUEUE_MAX, isBannerLive, isSafeUrl, type BannerTone, type FeaturesConfig, type MaintenanceConfig, type QueuedBanner } from '@/lib/siteConfig';
import { isoToLocal, localToIso, moveItem, Panel, RowActions, type TabProps } from './shared';

export function FeaturesTab({ draft, update }: TabProps) {
  useLang();
  const f = draft.features;
  const set = (p: Partial<FeaturesConfig>) => update((d) => ({ ...d, features: { ...d.features, ...p } }));
  const setMaint = (p: Partial<MaintenanceConfig>) => set({ maintenance: { ...f.maintenance, ...p } });
  const setBanner = (p: Partial<FeaturesConfig['banner']>) => set({ banner: { ...f.banner, ...p } });
  const queue = f.bannerQueue;
  const setQueue = (q: QueuedBanner[]) => set({ bannerQueue: q });
  const patchQ = (i: number, p: Partial<QueuedBanner>) => setQueue(queue.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const addQ = () => {
    let n = queue.length + 1;
    while (queue.some((x) => x.id === `b${n}`)) n++;
    setQueue([...queue, { id: `b${n}`, enabled: true, text: '', url: '', tone: 'brand', startsAt: '', endsAt: '' }]);
  };
  const toggle = (key: Exclude<keyof FeaturesConfig, 'banner' | 'bannerQueue' | 'maintenance'>, label: string) => (
    <CheckField label={label} checked={f[key]} onChange={(e) => set({ [key]: e.target.checked })} />
  );
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={L("Funksiyaları aç / bağla", "Функцияларды қосу / өшіру", "Enable / disable features")}>
        {toggle('registration', L("Yeni istifadəçi qeydiyyatı açıq olsun", "Жаңа пайдаланушыны тіркеу ашық болсын", "Allow new user registration"))}
        {toggle('chatWidget', L("DostEdu AI söhbət düyməsi mövcud olsun", "DostEdu AI чат түймесі көрсетілсін", "Show the DostEdu AI chat button"))}
        {toggle('themeToggle', L("Açıq/tünd tema düyməsi göstərilsin", "Ашық/қараңғы тақырып түймесі көрсетілсін", "Show the light/dark theme toggle"))}
        {toggle('installPrompt', L("Tətbiq kimi quraşdırma təklifi göstərilsin", "Қолданба ретінде орнату ұсынысы көрсетілсін", "Show the install-as-app prompt"))}
        {toggle('topStrip', L("Yuxarıdakı qurum zolağı göstərilsin", "Жоғарғы мекеме жолағы көрсетілсін", "Show the institution strip at the top"))}
        {toggle('stickyHeader', L("Yuxarı menyu səhifə ilə birlikdə sürüşməyib yerində qalsın", "Жоғарғы мәзір айналдырғанда орнында қалсын", "Keep the top navigation fixed while scrolling"))}
        {toggle('footerInstitutionCard', L("Footer-də qurum kartı göstərilsin", "Төменгі бөлікте мекеме картасы көрсетілсін", "Show the institution card in the footer"))}
        <p className="text-xs text-muted">{L("Söhbət düyməsini hamıya açmaq üçün ayrıca server tənzimləməsi (CHAT_PUBLIC) də lazımdır; burada yalnız bağlaya bilərsiniz.", "Чат түймесін барлығына ашу үшін CHAT_PUBLIC сервер параметрі де қажет; мұнда оны тек өшіруге болады.", "Making the chat button public also requires the CHAT_PUBLIC server setting; this panel can only disable it.")}</p>
      </Panel>
      <Panel title={L("Elan zolağı", "Хабарландыру жолағы", "Announcement banner")} text={L("Bütün ictimai səhifələrin yuxarısında görünən zolaq (məs. texniki iş, qəbul tarixi).", "Барлық ашық беттердің жоғарғы жағында көрінетін жолақ (мысалы, техникалық жұмыс немесе қабылдау күні).", "A banner shown at the top of all public pages, for example for maintenance or admission dates.")}>
        <CheckField label={L("Zolaq aktiv olsun", "Жолақ белсенді болсын", "Enable banner")} checked={f.banner.enabled} onChange={(e) => setBanner({ enabled: e.target.checked })} />
        <TextField label={L("Mətn", "Мәтін", "Text")} maxLength={300} value={f.banner.text} onChange={(e) => setBanner({ text: e.target.value })} />
        <TextField label={L("Keçid (ixtiyari)", "Сілтеме (міндетті емес)", "Link (optional)")} maxLength={300} placeholder={L('/events və ya https://…', '/events немесе https://…', '/events or https://…')} value={f.banner.url} onChange={(e) => setBanner({ url: e.target.value })}
          error={f.banner.url.trim() && !isSafeUrl(f.banner.url.trim()) ? L("/ və ya https:// ilə başlamalıdır", "/ немесе https:// арқылы басталуы керек", "Must start with / or https://") : undefined} />
        <SelectField label={L("Rəng", "Түс", "Color")} value={f.banner.tone} onChange={(e) => setBanner({ tone: e.target.value as BannerTone })}>
          <option value="brand">{L("Əsas rəng", "Негізгі түс", "Brand color")}</option><option value="warn">{L("Xəbərdarlıq", "Ескерту", "Warning")}</option><option value="danger">{L("Təcili (qırmızı)", "Шұғыл (қызыл)", "Urgent (red)")}</option>
        </SelectField>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label={L("Başlama vaxtı (ixtiyari)", "Басталу уақыты (міндетті емес)", "Start time (optional)")} type="datetime-local" value={isoToLocal(f.banner.startsAt)} onChange={(e) => setBanner({ startsAt: localToIso(e.target.value) })} hint={L("Boş = dərhal", "Бос болса = бірден", "Blank = immediately")} />
          <TextField label={L("Bitmə vaxtı (ixtiyari)", "Аяқталу уақыты (міндетті емес)", "End time (optional)")} type="datetime-local" value={isoToLocal(f.banner.endsAt)} onChange={(e) => setBanner({ endsAt: localToIso(e.target.value) })} hint={L("Boş = əl ilə söndürənədək", "Бос болса = қолмен өшіргенге дейін", "Blank = until manually disabled")}
            error={f.banner.startsAt && f.banner.endsAt && Date.parse(f.banner.endsAt) <= Date.parse(f.banner.startsAt) ? L("Bitmə vaxtı başlama vaxtından sonra olmalıdır", "Аяқталу уақыты басталу уақытынан кейін болуы керек", "End time must be after the start time") : undefined} />
        </div>
        {f.banner.enabled && f.banner.text && (isBannerLive(f.banner)
          ? <Badge tone="success">{L("İndi saytda görünür", "Қазір сайтта көрсетіліп тұр", "Visible on the site now")}</Badge>
          : <Badge tone="warn">{f.banner.startsAt && Date.now() < Date.parse(f.banner.startsAt) ? L("Hələ başlamayıb: vaxtı çatanda avtomatik görünəcək", "Әлі басталған жоқ: уақыты келгенде автоматты түрде көрсетіледі", "Not started yet; it will appear automatically at the scheduled time") : L("Müddəti bitib: saytda görünmür", "Мерзімі аяқталды: сайтта көрсетілмейді", "Expired; no longer visible on the site")}</Badge>)}
        <p className="text-xs text-muted">{L("Vaxt cihazınızın saat qurşağı ilə daxil edilir. Zolaq başlama və bitmə anında səhifəni yeniləmədən avtomatik görünür və itir.", "Уақыт құрылғыңыздың уақыт белдеуімен енгізіледі. Жолақ басталу және аяқталу уақытында бетті жаңартпай-ақ автоматты түрде пайда болады және жоғалады.", "Times use your device's time zone. The banner appears and disappears automatically at the scheduled times without refreshing the page.")}</p>
      </Panel>
      <div className="lg:col-span-2">
        <Panel title={L("Zolaq növbəsi (planlanmış zolaqlar)", "Жолақ кезегі (жоспарланған жолақтар)", "Banner queue (scheduled banners)")} text={L("Qəbul, imtahan, tətil kimi zolaqları əvvəlcədən tarixlə planlayın: hər biri vaxtı çatanda özü görünür, bitəndə itir. Eyni anda bir zolaq göstərilir: əvvəlcə yuxarıdakı əsas zolaq, görünmürsə bu siyahıdan vaxtı çatmış ilk zolaq (sıra vacibdir).", "Қабылдау, емтихан немесе демалыс туралы жолақтарды алдын ала жоспарлаңыз. Әрқайсысы белгіленген уақытта көрініп, мерзімі біткенде жоғалады. Бір уақытта бір жолақ көрсетіледі: алдымен негізгі жолақ, ол көрінбесе тізімдегі уақыты келген бірінші жолақ (реті маңызды).", "Schedule banners for admissions, exams, or holidays. Each appears at its start time and disappears when it expires. Only one banner is shown at a time: the main banner first, then the first eligible item in this ordered list.")}>
          {!queue.length && <p className="text-sm text-muted">{L("Hələ planlanmış zolaq yoxdur.", "Әзірге жоспарланған жолақ жоқ.", "No banners have been scheduled yet.")}</p>}
          <ul className="grid gap-3">
            {queue.map((q, i) => {
              const nm = `${L("Zolaq", "Жолақ", "Banner")} ${i + 1}`;
              const state = !q.enabled || !q.text.trim() ? null : isBannerLive(q) ? 'live' : q.startsAt && Date.now() < Date.parse(q.startsAt) ? 'wait' : 'ended';
              return (
                <li key={q.id} className="grid gap-3 rounded-xl border border-line bg-surface-2/50 p-4" aria-label={nm}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <CheckField label={`${nm}: ${L("aktiv", "белсенді", "enabled")}`} checked={q.enabled} onChange={(e) => patchQ(i, { enabled: e.target.checked })} />
                      {state === 'live' && <Badge tone="success">{L("Vaxtı çatıb", "Уақыты келді", "Scheduled time reached")}</Badge>}
                      {state === 'wait' && <Badge tone="warn">{L("Gözləyir", "Күтуде", "Waiting")}</Badge>}
                      {state === 'ended' && <Badge>{L("Müddəti bitib", "Мерзімі аяқталды", "Expired")}</Badge>}
                    </div>
                    <RowActions name={nm} first={i === 0} last={i === queue.length - 1} onUp={() => setQueue(moveItem(queue, i, -1))} onDown={() => setQueue(moveItem(queue, i, 1))} onRemove={() => setQueue(queue.filter((_, j) => j !== i))} />
                  </div>
                  <TextField label={`${nm}: ${L("mətn", "мәтін", "text")}`} maxLength={300} value={q.text} onChange={(e) => patchQ(i, { text: e.target.value })} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label={`${nm}: ${L("keçid (ixtiyari)", "сілтеме (міндетті емес)", "link (optional)")}`} maxLength={300} placeholder={L('/events və ya https://…', '/events немесе https://…', '/events or https://…')} value={q.url} onChange={(e) => patchQ(i, { url: e.target.value })}
                      error={q.url.trim() && !isSafeUrl(q.url.trim()) ? L("/ və ya https:// ilə başlamalıdır", "/ немесе https:// арқылы басталуы керек", "Must start with / or https://") : undefined} />
                    <SelectField label={`${nm}: ${L("rəng", "түс", "color")}`} value={q.tone} onChange={(e) => patchQ(i, { tone: e.target.value as BannerTone })}>
                      <option value="brand">{L("Əsas rəng", "Негізгі түс", "Brand color")}</option><option value="warn">{L("Xəbərdarlıq", "Ескерту", "Warning")}</option><option value="danger">{L("Təcili (qırmızı)", "Шұғыл (қызыл)", "Urgent (red)")}</option>
                    </SelectField>
                    <TextField label={`${nm}: ${L("başlama vaxtı", "басталу уақыты", "start time")}`} type="datetime-local" value={isoToLocal(q.startsAt)} onChange={(e) => patchQ(i, { startsAt: localToIso(e.target.value) })} hint={L("Boş = dərhal", "Бос болса = бірден", "Blank = immediately")} />
                    <TextField label={`${nm}: ${L("bitmə vaxtı", "аяқталу уақыты", "end time")}`} type="datetime-local" value={isoToLocal(q.endsAt)} onChange={(e) => patchQ(i, { endsAt: localToIso(e.target.value) })} hint={L("Boş = əl ilə söndürənədək", "Бос болса = қолмен өшіргенге дейін", "Blank = until manually disabled")}
                      error={q.startsAt && q.endsAt && Date.parse(q.endsAt) <= Date.parse(q.startsAt) ? L("Bitmə vaxtı başlama vaxtından sonra olmalıdır", "Аяқталу уақыты басталу уақытынан кейін болуы керек", "End time must be after the start time") : undefined} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div><Button variant="secondary" size="sm" onClick={addQ} disabled={queue.length >= BANNER_QUEUE_MAX}><Plus className="size-4" aria-hidden />{L("Zolaq əlavə et", "Жолақ қосу", "Add banner")}</Button></div>
        </Panel>
      </div>
      <div className="lg:col-span-2">
        <Panel title={L("Texniki iş rejimi", "Техникалық қызмет көрсету режимі", "Maintenance mode")} text={L("Aktiv olduqda admin və redaktordan başqa hamı yalnız aşağıdakı mətni görür (giriş səhifəsi açıq qalır ki, siz daxil ola biləsiniz). Bu, interfeysi bağlayır; verilənlərin özü Supabase səviyyəsində qorunmağa davam edir.", "Қосылған кезде әкімші мен редактордан басқалардың бәрі төмендегі мәтінді ғана көреді (кіру беті сіз кіре алуыңыз үшін ашық қалады). Бұл интерфейсті шектейді; деректер Supabase деңгейінде қорғала береді.", "When enabled, everyone except admins and editors sees only the message below. The login page remains available so you can sign in. This restricts the interface; data remains protected by Supabase.")}>
          <CheckField label={L("Texniki iş rejimi aktiv olsun", "Техникалық қызмет көрсету режимі қосылсын", "Enable maintenance mode")} checked={f.maintenance.enabled} onChange={(e) => setMaint({ enabled: e.target.checked })} />
          <TextField label={L("Başlıq", "Тақырып", "Title")} maxLength={120} value={f.maintenance.title} onChange={(e) => setMaint({ title: e.target.value })} />
          <TextArea label={L("Mətn", "Мәтін", "Text")} rows={3} maxLength={600} value={f.maintenance.message} onChange={(e) => setMaint({ message: e.target.value })} />
        </Panel>
      </div>
    </div>
  );
}
