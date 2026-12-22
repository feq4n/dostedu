import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { useState } from 'react';
import { useSeo } from '@/hooks/useSeo';
import { cultureApi } from '@/services/content';
import { colleges } from '@/utils/labels';
import { CoverImage } from '@/components/CoverImage';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { useT } from '@/lib/ui18n';

export default function Culture() {
  const u = useT();
  useSeo(u('culture.title'), u('culture.text'));
  const categories: readonly (readonly [string, string])[] = [
    ['', u('common.all')],
    ['values', u('culture.values')],
    ['traditions', u('culture.traditions')],
    ['student_life', u('culture.studentLife')],
  ];
  const { data, loading, error, reload } = useLocalizedAsync(() => cultureApi.list(), []);
  const [cat, setCat] = useState('');
  const shown = (data ?? []).filter((p) => !cat || p.category === cat);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={u('culture.title')} text={u('culture.text')} />
      <div role="group" aria-label={u('culture.sections')} className="mb-6 flex flex-wrap gap-2">
        {categories.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={cat === v} onClick={() => setCat(v)} className={`rounded-full border border-current/20 px-3 py-1 text-sm ${cat === v ? 'font-semibold underline' : ''}`}>{label}</button>
        ))}
      </div>
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : shown.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-2xl border border-current/10">
              <CoverImage path={p.imagePath} />
              <div className="p-5">
                <div className="flex flex-wrap gap-2">
                  <Badge>{categories.find(([v]) => v === p.category)?.[1]}</Badge>
                  {p.college && <Badge>{colleges[p.college]}</Badge>}
                </div>
                <h2 className="mt-3 break-words text-xl font-semibold">{p.title}</h2>
                <p className="mt-2 whitespace-pre-line break-words">{p.body}</p>
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title={u('culture.empty')} text={u('culture.emptyText')} />}
    </div>
  );
}
