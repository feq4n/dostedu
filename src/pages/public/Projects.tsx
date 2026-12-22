import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { useSeo } from '@/hooks/useSeo';
import { projectsApi } from '@/services/content';
import { useAuth } from '@/context/AuthContext';
import { TeamPanel } from '@/components/ProjectTeam';
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { useT } from '@/lib/ui18n';

export default function Projects() {
  const u = useT();
  useSeo(u('proj.title'), u('proj.text'));
  const { data, loading, error, reload } = useLocalizedAsync(() => projectsApi.list(), []);
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={u('proj.title')} text={u('proj.text')} />
      {loading ? <Skeleton className="h-48" />
        : error ? <ErrorState message={error} onRetry={reload} />
        : data?.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((p) => (
              <article key={p.id} className="rounded-2xl border border-current/10 p-5">
                <Badge>{p.kind === 'competition' ? u('proj.competition') : u('proj.project')}</Badge>
                <h2 className="mt-3 break-words text-xl font-semibold">{p.title}</h2>
                <p className="mt-2 whitespace-pre-line break-words">{p.description}</p>
                {p.result && <p className="mt-3 whitespace-pre-line break-words rounded-lg border border-current/10 p-3"><strong>{u('proj.result')}</strong> {p.result}</p>}
                <TeamPanel projectId={p.id} signedIn={Boolean(user)} competition={p.kind === 'competition'} />
                {p.deadline && <p className="mt-3 text-sm opacity-70">{u('proj.deadline', { d: p.deadline })}</p>}
              </article>
            ))}
          </div>
        ) : <EmptyState title={u('proj.empty')} text={u('proj.emptyText')} />}
    </div>
  );
}
