import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Search, Star } from 'lucide-react';
import { useRealtime } from '@/hooks/useRealtime';
import { useSeo } from '@/hooks/useSeo';
import { useCategoryMaps } from '@/hooks/useCategoryMaps';
import { useText } from '@/services/siteConfig';
import { announcementsApi, isSampleMode } from '@/services/content';
import { AnnouncementCard } from '@/components/cards';
import { CoverImage } from '@/components/CoverImage';
import { Badge, ButtonLink, EmptyState, ErrorState, ListSkeleton, PageHeader, SampleNotice, SelectField, TextField, Skeleton } from '@/components/ui';
import { formatDate, matchesQuery } from '@/utils/format';
import { useT } from '@/lib/ui18n';
import type { AnnouncementCategory } from '@/types';

export function Announcements() {
  const cats = useCategoryMaps();
  const t = useText();
  const u = useT();
  useSeo(u('ann.title'), u('ann.seo'));
  const { data, loading, error, reload, refresh } = useLocalizedAsync(() => announcementsApi.list(), []);
  useRealtime({ table: 'announcements' }, refresh, refresh);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'' | AnnouncementCategory>('');
  const [order, setOrder] = useState<'new' | 'old'>('new');

  const items = useMemo(() => {
    const f = (data ?? []).filter((a) => (!cat || a.category === cat) && matchesQuery(q, a.title, a.summary, a.body));
    f.sort((a, b) => (order === 'new' ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)));
    return [...f.filter((a) => a.important), ...f.filter((a) => !a.important)];
  }, [data, q, cat, order]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <PageHeader title={t('page.announcements.title')} text={t('page.announcements.text')} />
      {isSampleMode && <SampleNotice />}
      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]" role="search">
        <div className="relative"><TextField label={u('common.search')} type="search" placeholder={u('ann.searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" /><Search className="pointer-events-none absolute bottom-3 left-3 size-5 text-muted" aria-hidden /></div>
        <SelectField label={u('common.category')} value={cat} onChange={(e) => setCat(e.target.value as '' | AnnouncementCategory)}>
          <option value="">{u('common.all')}</option>
          {Object.entries(cats.announcements).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </SelectField>
        <SelectField label={u('common.sort')} value={order} onChange={(e) => setOrder(e.target.value as 'new' | 'old')}>
          <option value="new">{u('common.newest')}</option><option value="old">{u('common.oldest')}</option>
        </SelectField>
      </div>
      {loading ? <ListSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> :
        items.length ? <div className="grid gap-4" aria-live="polite">{items.map((a) => <AnnouncementCard key={a.id} a={a} />)}</div> :
          <EmptyState title={data?.length ? u('ann.noMatch') : u('ann.empty')} text={data?.length ? u('ann.noMatchText') : u('ann.emptyText')} />}
    </div>
  );
}

export function AnnouncementDetail() {
  const cats = useCategoryMaps();
  const u = useT();
  const { id = '' } = useParams();
  const { data, loading, error, reload } = useLocalizedAsync(() => announcementsApi.get(id), [id]);
  useSeo(data?.title ?? u('ann.single'), data?.summary);
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link to="/announcements" className="-ml-1 mb-4 flex min-h-11 w-fit items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden />{u('ann.all')}</Link>
      {loading ? <div className="grid gap-3"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-4 w-1/3" /><Skeleton className="h-40" /></div> :
        error ? <ErrorState message={error} onRetry={reload} /> :
          !data ? <EmptyState title={u('ann.notFound')} text={u('ann.notFoundText')} action={<ButtonLink to="/announcements">{u('ann.back')}</ButtonLink>} /> : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {data.important && <Badge tone="accent"><Star className="size-3" aria-hidden />{u('ann.important')}</Badge>}
                <Badge tone={cats.announcementTone(data.category)}>{cats.announcements[data.category]}</Badge>
                <time dateTime={data.createdAt} className="text-sm text-muted">{formatDate(data.createdAt)}</time>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{data.title}</h1>
              <CoverImage path={data.imagePath} className="mt-6 rounded-2xl" />
              <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed">{data.body.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
            </>
          )}
    </article>
  );
}
