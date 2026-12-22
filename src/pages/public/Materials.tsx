import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink, Search } from 'lucide-react';
import { useSaved } from '@/hooks/useSaved';
import { useSeo } from '@/hooks/useSeo';
import { useText } from '@/services/siteConfig';
import { isSampleMode, materialsApi } from '@/services/content';
import { MaterialCard, materialAction } from '@/components/cards';
import { formatBytes } from '@/utils/upload';
import { Badge, Button, ButtonLink, EmptyState, ErrorState, ListSkeleton, PageHeader, SampleNotice, SelectField, Skeleton, TextField } from '@/components/ui';
import { formatDate, matchesQuery } from '@/utils/format';
import { materialTypes } from '@/utils/labels';
import { useLang } from '@/lib/lang';
import { localeOf, useT } from '@/lib/ui18n';
import type { MaterialType } from '@/types';

export function Materials() {
  const t = useText();
  const u = useT();
  const lang = useLang();
  useSeo(u('mat.title'), u('mat.seo'));
  const { data, loading, error, reload } = useLocalizedAsync(() => materialsApi.list(), []);
  const saved = useSaved();
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');
  const [type, setType] = useState<'' | MaterialType>('');

  const subjects = useMemo(() => [...new Set((data ?? []).map((m) => m.subject))].sort((a, b) => a.localeCompare(b, localeOf(lang))), [data, lang]);
  const items = useMemo(() => (data ?? []).filter((m) =>
    (!subject || m.subject === subject) && (!type || m.fileType === type)
    && matchesQuery(q, m.title, m.subject, m.author, m.description, m.fileName)), [data, q, subject, type]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title={t('page.materials.title')} text={t('page.materials.text')} />
      {isSampleMode && <SampleNotice />}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_13rem_11rem]" role="search">
        <div className="relative"><TextField label={u('common.search')} type="search" placeholder={u('mat.searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" /><Search className="pointer-events-none absolute bottom-3 left-3 size-5 text-muted" aria-hidden /></div>
        <SelectField label={u('mat.subject')} value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">{u('mat.allSubjects')}</option>{subjects.map((s) => <option key={s}>{s}</option>)}</SelectField>
        <SelectField label={u('mat.type')} value={type} onChange={(e) => setType(e.target.value as '' | MaterialType)}><option value="">{u('common.all')}</option>{Object.entries(materialTypes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</SelectField>
      </div>
      {loading ? <ListSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> :
        items.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">{items.map((m) => <MaterialCard key={m.id} m={m} signedIn={saved.signedIn} saved={saved.ids.has(m.id)} onToggle={() => saved.toggle(m.id)} />)}</div> :
          <EmptyState title={data?.length ? u('mat.noMatch') : u('mat.empty')} text={data?.length ? u('mat.noMatchText') : u('mat.emptyText')} />}
      {!saved.signedIn && !loading && !!data?.length && <p className="mt-6 text-sm text-muted"><Link className="font-semibold text-brand hover:underline" to="/login">{u('mat.loginLink')}</Link>{u('mat.loginHintRest')}</p>}
    </div>
  );
}

export function MaterialDetail() {
  const { id = '' } = useParams();
  const u = useT();
  const { data, loading, error, reload } = useLocalizedAsync(() => materialsApi.get(id), [id]);
  const saved = useSaved();
  useSeo(data?.title ?? u('mat.single'), data?.description);
  const action = data ? materialAction(data) : null;
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link to="/materials" className="-ml-1 mb-4 flex min-h-11 w-fit items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden />{u('mat.all')}</Link>
      {loading ? <div className="grid gap-3"><Skeleton className="h-8 w-3/4" /><Skeleton className="h-32" /></div> : error ? <ErrorState message={error} onRetry={reload} /> :
        !data ? <EmptyState title={u('mat.notFound')} action={<ButtonLink to="/materials">{u('mat.back')}</ButtonLink>} /> : (
          <>
            <div className="flex flex-wrap items-center gap-2"><Badge tone="brand">{materialTypes[data.fileType]}</Badge><span className="text-sm text-muted">{data.subject}</span></div>
            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{data.title}</h1>
            <dl className="mt-5 grid grid-cols-2 gap-4 rounded-2xl border border-line bg-surface p-5 text-sm">
              <div><dt className="text-muted">{u('mat.author')}</dt><dd className="font-semibold">{data.author}</dd></div>
              <div><dt className="text-muted">{u('mat.added')}</dt><dd className="font-semibold">{formatDate(data.createdAt)}</dd></div>
              {data.fileName && <div className="col-span-2"><dt className="text-muted">{u('mat.file')}</dt><dd className="break-all font-semibold">{data.fileName}{data.fileSize ? ` · ${formatBytes(data.fileSize)}` : ''}</dd></div>}
            </dl>
            {data.description && <p className="mt-6 whitespace-pre-line leading-relaxed">{data.description}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {action ? <a href={action.href} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-brand-ink shadow-card hover:brightness-110">{action.download ? <Download className="size-4" aria-hidden /> : <ExternalLink className="size-4" aria-hidden />}{action.download ? u('mat.download') : u('mat.open')}</a> : <Badge tone="danger">{data.filePath ? u('mat.fileUnavailable') : u('mat.unsafeLink')}</Badge>}
              {saved.signedIn ? <Button variant="secondary" size="lg" onClick={() => saved.toggle(data.id)}>{saved.ids.has(data.id) ? u('mat.unsave') : u('mat.save')}</Button> : <ButtonLink variant="secondary" size="lg" to="/login">{u('mat.loginToSave')}</ButtonLink>}
            </div>
            <p className="mt-4 text-xs text-muted">{data.filePath ? u('mat.noteInternal') : u('mat.noteExternal')}</p>
          </>
        )}
    </article>
  );
}
