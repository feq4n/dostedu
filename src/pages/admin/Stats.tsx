import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { ErrorState, PageHeader, Skeleton } from '@/components/ui';
import { colleges, roleLabels } from '@/utils/labels';
import { localeOf, tr, useT } from '@/lib/ui18n';

interface Stats {
  totals: { users: number; registrations: number; members: number; pending_submissions: number; certificates: number; achievements: number };
  users: { college: string | null; role: string; n: number }[];
  events: { title: string; starts_at: string; n: number }[];
  projects: { title: string; kind: string; az: number; kz: number }[];
}
const TOTALS = [['users', 'stats.users'], ['registrations', 'stats.registrations'], ['members', 'stats.members'], ['pending_submissions', 'stats.pending'], ['certificates', 'stats.certificates'], ['achievements', 'stats.achievements']] as const;

async function load(): Promise<Stats> {
  if (!supabase) throw new Error(tr('stats.serviceOff'));
  const { data, error } = await supabase.rpc('admin_stats');
  if (error) throw new Error(tr('stats.loadError'));
  return data as Stats;
}

const Table = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => (
  <div className="mb-8 overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead><tr>{head.map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-current/10">{r.map((c, j) => <td key={j} className="break-words p-2">{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
);

export default function StatsPage() {
  const t = useT();
  const locale = localeOf();
  useSeo(`${t('stats.title')} (admin)`, undefined, { noindex: true });
  const { data, loading, error, reload } = useAsync(load, []);
  return (
    <>
      <PageHeader title={t('stats.title')} text={t('stats.text')} />
      {loading ? <Skeleton className="h-48" /> : error || !data ? <ErrorState message={error ?? ''} onRetry={reload} /> : (
        <>
          <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {TOTALS.map(([k, label]) => <div key={k} className="rounded-2xl border border-current/10 p-4"><dt className="text-sm opacity-70">{t(label)}</dt><dd className="text-2xl font-bold">{data.totals[k]}</dd></div>)}
          </dl>
          <h2 className="mb-2 text-lg font-bold">{t('stats.collegeRole')}</h2>
          <Table head={[t('stats.college'), t('stats.role'), t('stats.count')]} rows={data.users.map((u) => [u.college && u.college in colleges ? colleges[u.college as keyof typeof colleges] : t('stats.unselected'), roleLabels[u.role as keyof typeof roleLabels] ?? u.role, u.n])} />
          <h2 className="mb-2 text-lg font-bold">{t('stats.eventRegistrations')}</h2>
          <Table head={[t('stats.event'), t('stats.date'), t('stats.registrationsLabel')]} rows={data.events.map((e) => [e.title, new Date(e.starts_at).toLocaleDateString(locale), e.n])} />
          <h2 className="mb-2 text-lg font-bold">{t('stats.projects')}</h2>
          <Table head={[t('stats.name'), t('stats.kind'), 'ADPK', 'Bukenov']} rows={data.projects.map((p) => [p.title, p.kind === 'competition' ? t('proj.competition') : t('proj.project'), p.az, p.kz])} />
        </>
      )}
    </>
  );
}
