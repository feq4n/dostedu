import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Stats {
  totals: { users: number; registrations: number; members: number; pending_submissions: number; certificates: number; achievements: number };
  users: { college: string | null; role: string; n: number }[];
  events: { title: string; starts_at: string; n: number }[];
  projects: { title: string; kind: string; az: number; kz: number }[];
}
const COLLEGES: Record<string, string> = { az: 'ADPK', kz: 'Bukenov kolleci' };
const ROLES: Record<string, string> = { student: 'Tələbə', teacher: 'Müəllim', staff: 'Əməkdaş', editor: 'Koordinator', admin: 'Admin' };
const TOTALS: [keyof Stats['totals'], string][] = [['users', 'İstifadəçi'], ['registrations', 'Tədbir qeydiyyatı'], ['members', 'Layihə üzvlüyü'], ['pending_submissions', 'Gözləyən təqdim'], ['certificates', 'Sertifikat'], ['achievements', 'Nailiyyət']];

async function load(): Promise<Stats> {
  if (!supabase) throw new Error('Xidmət aktiv deyil');
  const { data, error } = await supabase.rpc('admin_stats');
  if (error) throw new Error('Statistikanı yükləmək alınmadı');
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
  useSeo('Statistika (admin)', undefined, { noindex: true });
  const { data, loading, error, reload } = useAsync(load, []);
  return (
    <>
      <PageHeader title="Statistika" text="İştirak göstəriciləri (yalnız ümumi say)." />
      {loading ? <Skeleton className="h-48" /> : error || !data ? <ErrorState message={error ?? ''} onRetry={reload} /> : (
        <>
          <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {TOTALS.map(([k, label]) => <div key={k} className="rounded-2xl border border-current/10 p-4"><dt className="text-sm opacity-70">{label}</dt><dd className="text-2xl font-bold">{data.totals[k]}</dd></div>)}
          </dl>
          <h2 className="mb-2 text-lg font-bold">Kollec və rol üzrə istifadəçilər</h2>
          <Table head={['Kollec', 'Rol', 'Say']} rows={data.users.map((u) => [COLLEGES[u.college ?? ''] ?? 'Seçilməyib', ROLES[u.role] ?? u.role, u.n])} />
          <h2 className="mb-2 text-lg font-bold">Tədbirlərə qeydiyyat (son 15)</h2>
          <Table head={['Tədbir', 'Tarix', 'Qeydiyyat']} rows={data.events.map((e) => [e.title, new Date(e.starts_at).toLocaleDateString('az-AZ'), e.n])} />
          <h2 className="mb-2 text-lg font-bold">Layihə və müsabiqələr (son 15)</h2>
          <Table head={['Ad', 'Növ', 'ADPK', 'Bukenov']} rows={data.projects.map((p) => [p.title, p.kind === 'competition' ? 'Müsabiqə' : 'Layihə', p.az, p.kz])} />
        </>
      )}
    </>
  );
}
