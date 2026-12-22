import { useLocalizedAsync } from '@/hooks/useLocalizedAsync';
import { useSeo } from '@/hooks/useSeo';
import { teamApi } from '@/services/content';
import { TeamCard } from '@/components/TeamCard';
import { colleges } from '@/utils/labels';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { useT } from '@/lib/ui18n';

export default function Team() {
  const t = useT();
  useSeo(t('team.title'), t('team.seo'));
  const { data, loading, error, reload } = useLocalizedAsync(() => teamApi.list(), []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader title={t('team.title')} text={t('team.text')} />
      {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-64" />)}</div>
        : error ? <ErrorState message={error} onRetry={reload} />
        : data?.length ? (
          <div className="grid gap-8">
            {[...(['az', 'kz'] as const).map((c) => ({ key: c, title: colleges[c], list: data.filter((m) => m.college === c) })), { key: 'other', title: t('team.other'), list: data.filter((m) => !m.college) }]
              .filter((g) => g.list.length > 0)
              .map((g) => (
                <section key={g.key} aria-label={g.title}>
                  {data.some((m) => m.college) && <h2 className="mb-3 text-xl font-semibold">{g.title}</h2>}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{g.list.map((m) => <TeamCard key={m.id} m={m} />)}</div>
                </section>
              ))}
          </div>
        )
        : <EmptyState title={t('team.emptyTitle')} text={t('team.emptyText')} />}
    </div>
  );
}
