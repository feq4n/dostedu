import { Link } from 'react-router-dom';
import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { withTranslations } from '@/services/translations';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { localeOf, tr, useT } from '@/lib/ui18n';
import type { UiKey } from '@/config/uiStrings';

interface Meeting { id: string; title: string; description: string; starts_at: string; ends_at: string | null; url: string | null }
const when = (v: string) => new Date(v).toLocaleString(localeOf(), { dateStyle: 'long', timeStyle: 'short' });
/** Bitmə vaxtı yazılmayıbsa görüş başlayandan 3 saat sonra bitmiş sayılır (əks halda “İndi canlı” həmişə qalırdı). */
const DEFAULT_LENGTH_MS = 3 * 60 * 60 * 1000;
const phase = (m: Meeting, now: number): 'ended' | 'live' | 'soon' => {
  const start = Date.parse(m.starts_at);
  const end = m.ends_at ? Date.parse(m.ends_at) : start + DEFAULT_LENGTH_MS;
  return end < now ? 'ended' : start <= now ? 'live' : 'soon';
};
const PHASE_KEY = { ended: 'meet.ended', live: 'meet.live', soon: 'meet.soon' } as const satisfies Record<'ended' | 'live' | 'soon', UiKey>;

async function load(): Promise<Meeting[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('list_meetings');
  if (error) throw new Error(tr('meet.loadFail'));
  return withTranslations(data as Meeting[]);
}

export default function Meetings() {
  const u = useT();
  useSeo(u('meet.title'), u('meet.seo'));
  const { user } = useAuth();
  const { data, loading, error, reload } = useLocalizedAsync(load, [user?.uid]);
  const now = Date.now();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={u('meet.title')} text={u('meet.text')} />
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((m) => {
            const p = phase(m, now);
            return (
              <article key={m.id} className="rounded-2xl border border-current/10 p-5">
                <Badge>{u(PHASE_KEY[p])}</Badge>
                <h2 className="mt-3 break-words text-xl font-semibold">{m.title}</h2>
                <p className="mt-1 text-sm opacity-70">{when(m.starts_at)}{m.ends_at && ` — ${new Date(m.ends_at).toLocaleTimeString(localeOf(), { timeStyle: 'short' })}`}</p>
                {m.description && <p className="mt-2 whitespace-pre-line break-words">{m.description}</p>}
                {p !== 'ended' && (
                  <p className="mt-3">
                    {m.url ? <a href={m.url} target="_blank" rel="noopener noreferrer" className="underline">{u('meet.join')}</a>
                      : <Link to="/login" className="underline">{u('meet.loginToJoin')}</Link>}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      ) : <EmptyState title={u('meet.none')} text={u('meet.noneText')} />}
    </div>
  );
}
