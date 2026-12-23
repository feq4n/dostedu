import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSeo } from '@/hooks/useSeo';
import { announcementsApi, eventsApi, isSampleMode, materialsApi } from '@/services/content';
import { useAuth } from '@/context/AuthContext';
import { ICONS } from '@/components/icons';
import { AnnouncementCard, EventCard, MaterialCard } from '@/components/cards';
import { ButtonLink, EmptyState, ErrorState, ListSkeleton, SampleNotice } from '@/components/ui';
import { useSiteSettings } from '@/services/site';
import { CollegeCards } from '@/components/CollegeCards';
import { useFeatures, useHomeConfig, useText } from '@/services/siteConfig';
import { DEFAULT_QUICK_LINKS, isExternalUrl, type HeroBgConfig, type HomeSectionId } from '@/lib/siteConfig';
import { L, useLang } from '@/lib/lang';
import { mix, readableOn } from '@/lib/color';

/** Giriş bölməsinin fonu (şəkil/gradient) və üstündəki mətnin rəngi. Standartda heç nə dəyişmir. */
function heroLook(h: HeroBgConfig): { style?: React.CSSProperties; overlay?: string; light: boolean | null } {
  if (h.mode === 'image' && h.imageUrl) {
    return { style: { backgroundImage: `url("${h.imageUrl}")`, backgroundSize: 'cover', backgroundPosition: 'center' }, overlay: `rgba(0,0,0,${h.overlay / 100})`, light: true };
  }
  if (h.mode === 'gradient') {
    return { style: { backgroundImage: `linear-gradient(${h.angle}deg, ${h.from}, ${h.to})` }, light: readableOn(mix(h.from, h.to, 0.5)) === '#ffffff' };
  }
  return { light: null };
}

function QuickAccess() {
  const { quickLinks } = useHomeConfig();
  const t = useText();
  const lang = useLang();
  if (!quickLinks.length) return null;
  const stockById = new Map(DEFAULT_QUICK_LINKS.map((q) => [q.id, q]));
  const cls = 'group relative flex min-h-24 flex-col items-start gap-2 sm:flex-row sm:items-center rounded-2xl border border-line bg-surface p-3 shadow-card sm:p-4 transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-pop';
  return (
    <nav aria-label={t('home.quick')} className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {quickLinks.map(({ id, to, title: rawTitle, text: rawText, icon }) => {
        const Icon = ICONS[icon];
        const stock = stockById.get(id);
        const isStock = lang !== 'az' && !!stock && stock.title === rawTitle && stock.text === rawText;
        const title = isStock ? t(`quick.${id}.title`) : rawTitle;
        const text = isStock ? t(`quick.${id}.text`) : rawText;
        const body = (
          <>
            <span className="grid size-9 shrink-0 place-items-center rounded-full sm:size-14 bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-brand-ink"><Icon className="size-5" aria-hidden /></span>
            <span className="w-full min-w-0 sm:w-auto sm:flex-1">
              <span className="block text-sm sm:text-base font-bold leading-tight">{title}</span>
              {text && <span className="mt-0.5 block text-[11px] leading-snug text-muted sm:text-sm">{text}</span>}
            </span>
            <ArrowRight className="absolute right-3 top-5 size-4 shrink-0 text-brand sm:static" aria-hidden />
          </>
        );
        return isExternalUrl(to)
          ? <a key={id} href={to} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>
          : <Link key={id} to={to} className={cls}>{body}</Link>;
      })}
    </nav>
  );
}

function SectionHead({ id, title, to, linkText }: { id: string; title: string; to: string; linkText?: string }) {
  const t = useText();
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-b border-line pb-3">
      <h2 id={id} className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
      <Link to={to} className="-mb-1 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-brand hover:underline">{linkText ?? t('home.section.all')}<ArrowRight className="size-4" aria-hidden /></Link>
    </div>
  );
}

/** Home: bölmələrin sırası, görünüşü, sürətli keçidlər və say admin panelindən (Görünüş → Ana səhifə) idarə olunur. */
export default function Home() {
  const t = useText();
  const lang = useLang();
  useSeo('DostEdu', lang === 'az' ? 'Azərbaycan Dövlət Pedaqoji Kolleci ilə J.K. Bukenov adına Qaraqanda kollecinin rəqəmsal əməkdaşlıq platforması: elanlar, tədris materialları, layihələr və birgə tədbirlər bir yerdə.' : t('home.hero.text'));
  const { user } = useAuth();
  const site = useSiteSettings();
  const home = useHomeConfig();
  const { registration } = useFeatures();
  const ann = useLocalizedAsync(() => announcementsApi.list(), []);
  const ev = useLocalizedAsync(() => eventsApi.list(), []);
  const mat = useLocalizedAsync(() => materialsApi.list(), []);
  const now = new Date().toISOString();
  const upcoming = (ev.data ?? []).filter((e) => e.startsAt >= now).slice(0, home.counts.events);
  const stats = home.showStats ? [
    { value: isSampleMode ? 0 : mat.data?.length ?? 0, label: t('home.stats.materials') },
    { value: isSampleMode ? 0 : upcoming.length, label: t('home.stats.events') },
  ].filter((x) => x.value > 0) : [];

  const heroTitle = lang === 'az' ? site.homeTitle : t('home.hero.title');
  const heroText = lang === 'az' ? site.homeText : t('home.hero.text');
  const look = heroLook(home.hero);
  const onCustom = look.light !== null;
  const strong = onCustom ? (look.light ? 'text-white' : 'text-[#111111]') : '';
  const soft = onCustom ? (look.light ? 'text-white/85' : 'text-[#111111]/80') : 'text-muted';
  const hero = (
    <section key="hero" style={look.style} className={`relative overflow-hidden border-b border-line ${onCustom ? '' : 'bg-gradient-to-b from-brand-soft/60 to-bg'}`}>
      {look.overlay && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: look.overlay }} />}
      {!onCustom && <div aria-hidden className="hero-pattern pointer-events-none absolute inset-0" />}
      <div className={`relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-center gap-x-2 px-4 py-8 md:grid-rows-[1fr_auto_auto_auto_auto_1fr] sm:gap-x-8 sm:px-6 sm:py-16`}>
        <div className="rise contents">
          <h1 className={`col-start-1 md:row-start-2 max-w-2xl text-[1.7rem] font-extrabold leading-[1.1] sm:text-5xl ${strong}`}>{heroTitle.slice(0, heroTitle.lastIndexOf(' ') + 1)}<span className={onCustom ? '' : 'text-brand'}>{heroTitle.slice(heroTitle.lastIndexOf(' ') + 1)}</span></h1>
          <img src="/hero-bridge.png" alt={L('Azərbaycan və Qazaxıstan bayraqları, əlsıxma', 'Әзербайжан мен Қазақстан тулары, қол алысу', 'Flags of Azerbaijan and Kazakhstan, handshake')} width={330} height={297} className="col-start-2 row-span-1 w-full max-w-md justify-self-end md:row-start-1 md:row-span-6" />
          <p className={`col-span-2 md:col-span-1 md:col-start-1 md:row-start-3 mt-4 max-w-xl text-base sm:text-lg ${soft}`}>{heroText}</p>
          <div className="col-span-2 md:col-span-1 md:col-start-1 md:row-start-4 mt-6 flex flex-wrap gap-3">
            {user ? (
              <ButtonLink to="/dashboard" size="lg">{t('home.hero.cabinet')}</ButtonLink>
            ) : (
              <>
                {registration && <ButtonLink to="/register" size="lg">{t('home.hero.register')}</ButtonLink>}
                <ButtonLink to="/login" variant={registration ? 'secondary' : 'primary'} size="lg">{t('home.hero.login')}</ButtonLink>
              </>
            )}
          </div>
          {stats.length > 0 && (
            <dl className={`col-span-2 md:col-span-1 md:col-start-1 md:row-start-5 mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t pt-5 ${onCustom ? (look.light ? 'border-white/30' : 'border-black/20') : 'border-line'}`}>
              {stats.map((x) => (
                <div key={x.label} className="flex flex-col-reverse">
                  <dt className={`mt-1 text-sm ${soft}`}>{x.label}</dt>
                  <dd className={`tabular font-display text-3xl font-extrabold leading-none ${onCustom ? strong : 'text-brand'}`}>{x.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );

  const sections: Record<Exclude<HomeSectionId, 'hero'>, ReactNode> = {
    quick: <QuickAccess key="quick" />,
    colleges: (
      <section key="colleges" aria-labelledby="col-h">
        <SectionHead id="col-h" title={t('home.section.colleges')} to="/about" />
        <CollegeCards />
      </section>
    ),
    announcements: (
      <section key="announcements" aria-labelledby="ann-h">
        <SectionHead id="ann-h" title={t('home.section.announcements')} to="/announcements" />
        {ann.loading ? <ListSkeleton rows={3} /> : ann.error ? <ErrorState message={ann.error} onRetry={ann.reload} /> :
          ann.data?.length ? <div className="grid gap-4 md:grid-cols-3">{ann.data.slice(0, home.counts.announcements).map((a) => <AnnouncementCard key={a.id} a={a} />)}</div> :
            <EmptyState title={t('home.empty.announcements')} text={t('home.empty.announcementsText')} />}
      </section>
    ),
    materials: (
      <section key="materials" aria-labelledby="mat-h">
        <SectionHead id="mat-h" title={t('home.section.materials')} to="/materials" />
        {mat.loading ? <ListSkeleton rows={2} /> : mat.error ? <ErrorState message={mat.error} onRetry={mat.reload} /> :
          mat.data?.length ? <div className="grid gap-4 md:grid-cols-3">{mat.data.slice(0, home.counts.materials).map((m) => <MaterialCard key={m.id} m={m} />)}</div> :
            <EmptyState title={t('home.empty.materials')} />}
      </section>
    ),
    events: (
      <section key="events" aria-labelledby="ev-h">
        <SectionHead id="ev-h" title={t('home.section.events')} to="/events" />
        {ev.loading ? <ListSkeleton rows={2} /> : ev.error ? <ErrorState message={ev.error} onRetry={ev.reload} /> :
          upcoming.length ? <div className="grid gap-4 md:grid-cols-3">{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</div> :
            <EmptyState title={t('home.empty.events')} text={t('home.empty.eventsText')} />}
      </section>
    ),
  };

  // Ardıcıl bölmələr eyni konteynerdə; giriş bölməsi (hero) tam enlidir və sıradakı yerini saxlayır.
  const blocks: ReactNode[] = [];
  let group: ReactNode[] = [];
  let notice = isSampleMode;
  const flush = () => {
    if (!group.length) return;
    blocks.push(<div key={`g${blocks.length}`} className="mx-auto max-w-7xl space-y-12 px-4 pt-10 sm:px-6">{group}</div>);
    group = [];
  };
  for (const sec of home.sections) {
    if (!sec.visible) continue;
    if (sec.id === 'hero') { flush(); blocks.push(hero); continue; }
    if (notice) { group.push(<SampleNotice key="sample" />); notice = false; }
    group.push(sections[sec.id]);
  }
  flush();
  return <>{blocks}</>;
}
