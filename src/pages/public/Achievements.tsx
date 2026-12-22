import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { withTranslations } from '@/services/translations';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { colleges } from '@/utils/labels';
import { CoverImage } from '@/components/CoverImage';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { localeOf, tr, useT } from '@/lib/ui18n';

interface Row { id: string; title: string; description: string; college: 'az' | 'kz' | null; achieved_on: string; winners: { name: string; place: string }[]; hidden_count: number; image_path?: string }

async function load(): Promise<Row[]> {
  if (!supabase) return [];
  const [list, images] = await Promise.all([supabase.rpc('public_achievements'), supabase.rpc('public_achievement_images')]);
  if (list.error) throw new Error(tr('ach.loadFail'));
  const paths = new Map(((images.data ?? []) as { id: string; image_path: string }[]).map((i) => [i.id, i.image_path]));
  return withTranslations((list.data as Row[]).map((row) => ({ ...row, image_path: paths.get(row.id) })));
}

export default function Achievements() {
  const u = useT();
  useSeo(u('ach.title'), u('ach.text'));
  const { data, loading, error, reload } = useLocalizedAsync(load, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={u('ach.title')} text={u('ach.text')} />
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((a) => (
            <article key={a.id} className="overflow-hidden rounded-2xl border border-current/10">
              <CoverImage path={a.image_path} />
              <div className="p-5">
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
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title={u('ach.empty')} text={u('ach.emptyText')} />}
    </div>
  );
}
