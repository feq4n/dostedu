import { useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { eventsApi, projectsApi } from '@/services/content';
import { saveBlob } from '@/utils/download';
import { EmptyState, ErrorState, PageHeader, SelectField, Skeleton } from '@/components/ui';

interface Row { name: string; email: string; college: string; role: string }
const COLLEGES: Record<string, string> = { az: 'ADPK', kz: 'Bukenov kolleci' };
const ROLES: Record<string, string> = { student: 'Tələbə', teacher: 'Müəllim', staff: 'Əməkdaş', editor: 'Koordinator', admin: 'Admin' };
const cell = (v: string) => `"${v.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;

async function loadRows(target: string): Promise<Row[]> {
  if (!supabase || !target) return [];
  const [kind, id] = target.split(':');
  if (kind === 'event') {
    const { data, error } = await supabase.rpc('event_registrants', { p_event: id });
    if (error) throw new Error('Siyahını yükləmək alınmadı');
    return (data as { name: string; email: string; college: string | null; role: string | null }[]).map((r) => ({ name: r.name, email: r.email, college: COLLEGES[r.college ?? ''] ?? '', role: ROLES[r.role ?? ''] ?? '' }));
  }
  const { data, error } = await supabase.rpc('project_team', { p_project: id });
  if (error) throw new Error('Siyahını yükləmək alınmadı');
  return (data as { first_name: string; last_name: string; college: string | null; role: string }[]).map((r) => ({ name: `${r.first_name} ${r.last_name}`, email: '', college: COLLEGES[r.college ?? ''] ?? '', role: ROLES[r.role] ?? '' }));
}

export default function Registrants() {
  useSeo('İştirakçı siyahıları (admin)', undefined, { noindex: true });
  const [target, setTarget] = useState('');
  const options = useAsync(async () => {
    const [events, projects] = await Promise.all([eventsApi.list(), projectsApi.list()]);
    return [
      ...events.map((e) => ({ value: `event:${e.id}`, label: `Tədbir — ${e.title}` })),
      ...projects.filter((p) => p.kind === 'competition').map((p) => ({ value: `project:${p.id}`, label: `Müsabiqə — ${p.title}` })),
    ];
  }, []);
  const rows = useAsync(() => loadRows(target), [target]);
  // Ortaq saveBlob: Android/PWA-da faylı dərhal ləğv etmədən endirir (URL gec azad olunur)
  const exportCsv = () => {
    const csv = ['Ad;E-poçt;Kollec;Rol', ...(rows.data ?? []).map((r) => [r.name, r.email, r.college, r.role].map(cell).join(';'))].join('\n');
    void saveBlob('istirakcilar.csv', new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  };
  return (
    <>
      <PageHeader title="İştirakçı siyahıları" text="Tədbir və müsabiqələrə qeydiyyatdan keçənlər." />
      {options.loading ? <Skeleton className="h-12" /> : options.error ? <ErrorState message={options.error} onRetry={options.reload} /> : !options.data?.length ? (
        <EmptyState title="Hələ tədbir və ya müsabiqə yoxdur" text="Əvvəlcə tədbir və ya müsabiqə əlavə edin: qeydiyyatdan keçənlər burada görünəcək." />
      ) : (
        <div className="mb-4 max-w-xl">
          <SelectField label="Tədbir və ya müsabiqə" value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Seçin…</option>
            {options.data.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </SelectField>
        </div>
      )}
      {!target ? null : rows.loading ? <Skeleton className="h-32" /> : rows.error ? <ErrorState message={rows.error} onRetry={rows.reload} /> : rows.data?.length ? (
        <>
          <p className="mb-2">Cəmi: {rows.data.length} · <button type="button" className="underline" onClick={exportCsv}>CSV yüklə</button></p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr><th className="p-2">Ad</th><th className="p-2">E-poçt</th><th className="p-2">Kollec</th><th className="p-2">Rol</th></tr></thead>
              <tbody>{rows.data.map((r, i) => <tr key={i} className="border-t border-current/10"><td className="p-2">{r.name}</td><td className="p-2 break-all">{r.email || '—'}</td><td className="p-2">{r.college}</td><td className="p-2">{r.role}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      ) : <EmptyState title="Hələ qeydiyyat yoxdur" text="Qeydiyyatdan keçənlər burada görünəcək." />}
    </>
  );
}
