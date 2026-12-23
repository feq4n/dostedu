import { tl } from '@/lib/adminLabels';
import { L, useLang } from '@/lib/lang';
import { Badge, TextArea, TextField } from '@/components/ui';
import { SEO_DESC_MAX, SEO_PAGES, SEO_TITLE_MAX, type SeoPage, type SeoPageId } from '@/lib/siteConfig';
import { SITE_URL } from '@/config/site';
import { ImagePicker } from './BrandTab';
import { Panel, type TabProps } from './shared';

const EMPTY: SeoPage = { title: '', description: '', image: '' };

export function SeoTab({ draft, update }: TabProps) {
  useLang();
  const seo = draft.seo;
  const setPage = (id: SeoPageId, p: Partial<SeoPage>) => update((d) => {
    const next = { ...(d.seo.pages[id] ?? EMPTY), ...p };
    const pages = { ...d.seo.pages };
    if (!next.title && !next.description && !next.image) delete pages[id]; else pages[id] = next;
    return { ...d, seo: { ...d.seo, pages } };
  });
  return (
    <div className="grid gap-6">
      <Panel title={L("Paylaşım şəkli (og-image)", "Бөлісу суреті (og-image)", "Social sharing image (og-image)")} text={L("Link Telegram, WhatsApp, Facebook-da paylaşılanda görünən şəkil. Boş = quraşdırma faylındakı standart şəkil. Tövsiyə: 1200×630 px.", "Сілтеме Telegram, WhatsApp немесе Facebook-та бөліскенде көрсетілетін сурет. Бос қалса, бастапқы сурет қолданылады. Ұсынылатын өлшем: 1200×630 px.", "Image shown when a link is shared on Telegram, WhatsApp or Facebook. Leave blank to use the default image. Recommended size: 1200×630 px.")}>
        <ImagePicker label={L("Bütün səhifələr üçün", "Барлық беттер үшін", "For all pages")} url={seo.ogImageUrl} fallback="/og-image.png" previewClass="h-16 w-32" onUrl={(u) => update((d) => ({ ...d, seo: { ...d.seo, ogImageUrl: u } }))} />
        <p className="text-xs text-muted">{L("Diqqət: Telegram/WhatsApp kimi önizləmə botları səhifənin skriptini işlətmir, ona görə bəzən yalnız ilkin (standart) başlıq və şəkli göstərə bilər. Axtarış sistemləri (Google) isə burada yazılanı oxuyur.", "Назар аударыңыз: Telegram/WhatsApp сияқты алдын ала қарау боттары бет скрипттерін орындамайды, сондықтан кейде тек бастапқы тақырып пен суретті көрсетуі мүмкін. Ал Google сияқты іздеу жүйелері мұнда енгізілген мәтінді оқиды.", "Note: Preview bots such as Telegram and WhatsApp do not run page scripts, so they may show only the default title and image. Search engines such as Google can read the values entered here.")}</p>
      </Panel>
      <Panel title={L("Səhifələrin başlığı və təsviri", "Беттердің тақырыбы мен сипаттамасы", "Page titles and descriptions")} text={L("Boş buraxılan sahə kodun öz mətnini saxlayır. Başlığa saytın adı avtomatik əlavə olunmur: yazdığınız kimi göstərilir.", "Бос қалдырылған өріс кодтағы бастапқы мәтінді пайдаланады. Тақырыпқа сайт атауы автоматты түрде қосылмайды; ол дәл енгізілгендей көрсетіледі.", "Empty fields use the default text from the code. The site name is not added to titles automatically; titles appear exactly as entered.")}>
        <div className="grid gap-3">
          {SEO_PAGES.map((p) => {
            const v = seo.pages[p.id] ?? EMPTY;
            const filled = Boolean(v.title || v.description || v.image);
            return (
              <details key={p.id} className="rounded-xl border border-line bg-surface-2/40 p-4">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-sm font-semibold">
                  {tl(p.label)}<span className="font-normal text-muted">{p.path}</span>
                  {filled && <Badge tone="brand">{L("Tənzimlənib", "Бапталған", "Customized")}</Badge>}
                </summary>
                <div className="mt-4 grid gap-3">
                  <TextField label={L("Başlıq", "Тақырып", "Title")} maxLength={SEO_TITLE_MAX} value={v.title} onChange={(e) => setPage(p.id, { title: e.target.value })} hint={L(`${v.title.length} / ${SEO_TITLE_MAX} (Google ~60 simvol göstərir)`, `${v.title.length} / ${SEO_TITLE_MAX} (Google шамамен 60 таңба көрсетеді)`, `${v.title.length} / ${SEO_TITLE_MAX} (Google displays about 60 characters)`)} />
                  <TextArea label={L("Təsvir", "Сипаттама", "Description")} rows={3} maxLength={SEO_DESC_MAX} value={v.description} onChange={(e) => setPage(p.id, { description: e.target.value })} hint={L(`${v.description.length} / ${SEO_DESC_MAX} (ideal: 120–160)`, `${v.description.length} / ${SEO_DESC_MAX} (ұсынылатын ұзындық: 120–160)`, `${v.description.length} / ${SEO_DESC_MAX} (recommended: 120–160)`)} />
                  <ImagePicker label={L("Bu səhifənin paylaşım şəkli (ixtiyari)", "Осы беттің бөлісу суреті (міндетті емес)", "Sharing image for this page (optional)")} url={v.image} fallback="" resetLabel={L("Sil", "Жою", "Remove")} previewClass="h-14 w-28" onUrl={(u) => setPage(p.id, { image: u })} />
                  {(v.title || v.description) && (
                    <div className="rounded-lg border border-line bg-surface p-3" aria-label={L("Axtarışda görünüş", "Іздеу нәтижесіндегі көрініс", "Search preview")}>
                      <p className="truncate text-xs text-muted">{SITE_URL}{p.path === '/' ? '' : p.path}</p>
                      <p className="truncate text-base font-semibold text-brand">{v.title || L('(standart başlıq)', '(әдепкі тақырып)', '(default title)')}</p>
                      <p className="line-clamp-2 text-sm text-muted">{v.description || L('(standart təsvir)', '(әдепкі сипаттама)', '(default description)')}</p>
                    </div>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
