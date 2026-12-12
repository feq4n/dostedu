import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { colleges } from '@/utils/labels';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Row { id: string; title: string; description: string; college: 'az' | 'kz' | null; achieved_on: string; winners: { name: string; place: string }[]; hidden_count: number }

async function load(): Promise<Row[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('public_achievements');
  if (error) throw new Error('Nailiyyətləri yükləmək alınmadı');
  return data as Row[];
}

export default function Achievements() {
  useSeo('Nailiyyətlər', 'Müsabiqə nəticələri və iştirakçıların nailiyyətləri.');
  const { data, loading, error, reload } = useAsync(load, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title="Nailiyyətlər" text="Müsabiqə nəticələri və iştirakçıların nailiyyətləri." />
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((a) => (
            <article key={a.id} className="rounded-2xl border border-current/10 p-5">
              <div className="flex flex-wrap gap-2">
                <Badge>{new Date(a.achieved_on).toLocaleDateString('az-AZ')}</Badge>
                {a.college && <Badge>{colleges[a.college]}</Badge>}
              </div>
              <h2 className="mt-3 break-words text-xl font-semibold">{a.title}</h2>
              {a.description && <p className="mt-2 whitespace-pre-line break-words">{a.description}</p>}
              {(a.winners.length > 0 || a.hidden_count > 0) && (
                <ul className="mt-3 grid gap-1 text-sm">
                  {a.winners.map((w, i) => <li key={i} className="break-words">{w.place && <strong>{w.place}: </strong>}{w.name}</li>)}
                  {a.hidden_count > 0 && <li className="opacity-70">+ {a.hidden_count} iştirakçı (adı göstərilmir)</li>}
                </ul>
              )}
            </article>
          ))}
        </div>
      ) : <EmptyState title="Hələ nailiyyət yoxdur" text="Müsabiqə nəticələri burada görünəcək." />}
    </div>
  );
}
