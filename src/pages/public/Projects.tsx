import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { projectsApi } from '@/services/content';
import { useAuth } from '@/context/AuthContext';
import { TeamPanel } from '@/components/ProjectTeam';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

export default function Projects() {
  useSeo('Layihələr və müsabiqələr', 'İki kollecin birgə layihələri və müsabiqələri.');
  const { data, loading, error, reload } = useAsync(() => projectsApi.list(), []);
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title="Layihələr və müsabiqələr" text="İki kollecin birgə layihələri və müsabiqələri." />
      {loading ? <Skeleton className="h-48" />
        : error ? <ErrorState message={error} onRetry={reload} />
        : data?.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((p) => (
              <article key={p.id} className="rounded-2xl border border-current/10 p-5">
                <Badge>{p.kind === 'competition' ? 'Müsabiqə' : 'Layihə'}</Badge>
                <h2 className="mt-3 break-words text-xl font-semibold">{p.title}</h2>
                <p className="mt-2 whitespace-pre-line break-words">{p.description}</p>
                {p.result && <p className="mt-3 whitespace-pre-line break-words rounded-lg border border-current/10 p-3"><strong>Nəticə:</strong> {p.result}</p>}
                <TeamPanel projectId={p.id} signedIn={Boolean(user)} competition={p.kind === 'competition'} />
                {p.deadline && <p className="mt-3 text-sm opacity-70">Son tarix: {p.deadline}</p>}
              </article>
            ))}
          </div>
        ) : <EmptyState title="Hələ layihə yoxdur" text="Yeni layihə və müsabiqələr burada görünəcək." />}
    </div>
  );
}
