import { Link } from 'react-router-dom';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Meeting { id: string; title: string; description: string; starts_at: string; ends_at: string | null; url: string | null }
const when = (v: string) => new Date(v).toLocaleString('az-AZ', { dateStyle: 'long', timeStyle: 'short' });

async function load(): Promise<Meeting[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('list_meetings');
  if (error) throw new Error('Görüşləri yükləmək alınmadı');
  return data as Meeting[];
}

export default function Meetings() {
  useSeo('Canlı görüşlər', 'İki kollecin tələbə və müəllimlərinin onlayn görüşləri.');
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(load, [user?.uid]);
  const now = new Date().toISOString();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title="Canlı görüşlər" text="İki kollecin iştirakçılarının onlayn görüşləri. Qoşulma linki yalnız daxil olmuş istifadəçilərə göstərilir." />
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((m) => (
            <article key={m.id} className="rounded-2xl border border-current/10 p-5">
              <Badge>{m.ends_at && m.ends_at < now ? 'Bitib' : m.starts_at <= now ? 'İndi canlı' : 'Tezliklə'}</Badge>
              <h2 className="mt-3 break-words text-xl font-semibold">{m.title}</h2>
              <p className="mt-1 text-sm opacity-70">{when(m.starts_at)}{m.ends_at && ` — ${new Date(m.ends_at).toLocaleTimeString('az-AZ', { timeStyle: 'short' })}`}</p>
              {m.description && <p className="mt-2 whitespace-pre-line break-words">{m.description}</p>}
              <p className="mt-3">
                {m.url ? <a href={m.url} target="_blank" rel="noopener noreferrer" className="underline">Görüşə qoşul</a>
                  : <Link to="/login" className="underline">Qoşulmaq üçün daxil olun</Link>}
              </p>
            </article>
          ))}
        </div>
      ) : <EmptyState title="Yaxın görüş yoxdur" text="Planlaşdırılan canlı görüşlər burada görünəcək." />}
    </div>
  );
}
