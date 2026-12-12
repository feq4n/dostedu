import { useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { cultureApi } from '@/services/content';
import { colleges } from '@/utils/labels';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

const CATEGORIES = [['', 'Hamısı'], ['values', 'Milli dəyərlər'], ['traditions', 'Adət-ənənələr'], ['student_life', 'Tələbə həyatı']] as const;

export default function Culture() {
  useSeo('Mədəniyyət və dostluq', 'Azərbaycan və Qazaxıstanın milli-mədəni dəyərləri, adət-ənənələri və tələbə həyatı.');
  const { data, loading, error, reload } = useAsync(() => cultureApi.list(), []);
  const [cat, setCat] = useState('');
  const shown = (data ?? []).filter((p) => !cat || p.category === cat);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title="Mədəniyyət və dostluq" text="Azərbaycan və Qazaxıstanın milli-mədəni dəyərləri, adət-ənənələri və tələbə həyatı." />
      <div role="group" aria-label="Bölmələr" className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={cat === v} onClick={() => setCat(v)} className={`rounded-full border border-current/20 px-3 py-1 text-sm ${cat === v ? 'font-semibold underline' : ''}`}>{label}</button>
        ))}
      </div>
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : shown.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((p) => (
            <article key={p.id} className="rounded-2xl border border-current/10 p-5">
              <div className="flex flex-wrap gap-2">
                <Badge>{CATEGORIES.find(([v]) => v === p.category)?.[1]}</Badge>
                {p.college && <Badge>{colleges[p.college]}</Badge>}
              </div>
              <h2 className="mt-3 break-words text-xl font-semibold">{p.title}</h2>
              <p className="mt-2 whitespace-pre-line break-words">{p.body}</p>
            </article>
          ))}
        </div>
      ) : <EmptyState title="Hələ yazı yoxdur" text="Mədəniyyət və dostluq yazıları burada görünəcək." />}
    </div>
  );
}
