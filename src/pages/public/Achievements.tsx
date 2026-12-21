import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { colleges } from '@/utils/labels';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { localeOf, tr, useT } from '@/lib/ui18n';

interface Row { id: string; title: string; description: string; college: 'az' | 'kz' | null; achieved_on: string; winners: { name: string; place: string }[]; hidden_count: number }

async function load(): Promise<Row[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('public_achievements');
  if (error) throw new Error(tr('ach.loadFail'));
  return data as Row[];
}

export default function Achievements() {
  const u = useT();
  useSeo(u('ach.title'), u('ach.text'));
  const { data, loading, error, reload } = useAsync(load, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={u('ach.title')} text={u('ach.text')} />
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((a) => (
            <article key={a.id} className="rounded-2xl border border-current/10 p-5">
              <div className="flex flex-wrap gap-2">
                <Badge>{new Date(a.achieved_on).toLocaleDateString(localeOf())}</Badge>
                {a.college && <Badge>{colleges[a.college]}</Badge>}
              </div>
              <h2 className="mt-3 break-words text-xl font-semibold">{a.title}</h2>
              {a.description && <p className="mt-2 whitespace-pre-line break-words">{a.description}</p>}
              {(a.winners.length > 0 || a.hidden_count > 0) && (
                <ul className="mt-3 grid gap-1 text-sm">
                  {a.winners.map((w, i) => <li key={i} className="break-words">{w.place && <strong>{w.place}: </strong>}{w.name}</li>)}
                  {a.hidden_count > 0 && <li className="opacity-70">{u('ach.hiddenParticipants', { n: a.hidden_count })}</li>}
                </ul>
              )}
            </article>
          ))}
        </div>
      ) : <EmptyState title={u('ach.empty')} text={u('ach.emptyText')} />}
    </div>
  );
}
