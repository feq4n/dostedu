import { localize } from '@/lib/localize';
import { useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { eventsApi, projectsApi } from '@/services/content';
import { getLang, useLang } from '@/lib/lang';
import { saveBlob } from '@/utils/download';
import { EmptyState, ErrorState, PageHeader, SelectField, Skeleton } from '@/components/ui';

const TR: Record<string, [string, string]> = {
  'Siyahını yükləmək alınmadı': ['Тізімді жүктеу мүмкін болмады', 'Could not load the list'],
  'İştirakçı siyahıları': ['Қатысушылар тізімі', 'Participant lists'],
  'Tədbir və müsabiqələrə qeydiyyatdan keçənlər.': ['Іс-шаралар мен байқауларға тіркелгендер.', 'People registered for events and competitions.'],
  'Hələ tədbir və ya müsabiqə yoxdur': ['Әзірге іс-шара да, байқау да жоқ', 'No events or competitions yet'],
  'Əvvəlcə tədbir və ya müsabiqə əlavə edin: qeydiyyatdan keçənlər burada görünəcək.': ['Алдымен іс-шара не байқау қосыңыз: тіркелгендер осында көрінеді.', 'Add an event or competition first: registrants will appear here.'],
  'Tədbir və ya müsabiqə': ['Іс-шара немесе байқау', 'Event or competition'],
  'Hamısı': ['Барлығы', 'All'],
  'Hələ qeydiyyat yoxdur': ['Әзірге тіркелу жоқ', 'No registrations yet'],
  'CSV yüklə': ['CSV жүктеу', 'Download CSV'],
  'Hamısını CSV yüklə': ['Барлығын CSV жүктеу', 'Download all as CSV'],
  'Cəmi': ['Барлығы', 'Total'],
  'Ad': ['Аты', 'Name'],
  'E-poçt': ['Эл. пошта', 'Email'],
  'Kollec': ['Колледж', 'College'],
  'Rol': ['Рөлі', 'Role'],
  'Tədbir': ['Іс-шара', 'Event'],
  'Müsabiqə': ['Байқау', 'Competition'],
  'Tələbə': ['Студент', 'Student'],
  'Müəllim': ['Оқытушы', 'Teacher'],
  'Əməkdaş': ['Қызметкер', 'Staff'],
  'Koordinator': ['Үйлестіруші', 'Coordinator'],
  'Admin': ['Әкімші', 'Admin'],
  'Bukenov kolleci': ['Бөкенов колледжі', 'Bukenov College'],
  ADPK: ['АМПК', 'ADPC'],
};
const tx = (s: string) => { const l = getLang(); return l === 'az' ? s : TR[s]?.[l === 'kk' ? 0 : 1] ?? s; };

interface Row { name: string; email: string; college: string; role: string }
interface Group { value: string; label: string; rows: Row[] }
const COLLEGES: Record<string, string> = { az: 'ADPK', kz: 'Bukenov kolleci' };
const ROLES: Record<string, string> = { student: 'Tələbə', teacher: 'Müəllim', staff: 'Əməkdaş', editor: 'Koordinator', admin: 'Admin' };
const collegeLabel = (value: string | null) => value ? tx(COLLEGES[value] ?? value) : '—';
const roleLabel = (value: string | null) => value ? tx(ROLES[value] ?? value) : '—';
const cell = (v: string) => `"${v.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;

async function loadRows(target: string): Promise<Row[]> {
  if (!supabase) return [];
  const [kind, id] = target.split(':');
  if (kind === 'event') {
    const { data, error } = await supabase.rpc('event_registrants', { p_event: id });
    if (error) throw new Error(tx('Siyahını yükləmək alınmadı'));
    return (data as { name: string; email: string; college: string | null; role: string | null }[]).map((r) => ({ name: r.name, email: r.email, college: collegeLabel(r.college), role: roleLabel(r.role) }));
  }
  const { data, error } = await supabase.rpc('project_team', { p_project: id });
  if (error) throw new Error(tx('Siyahını yükləmək alınmadı'));
  return (data as { first_name: string; last_name: string; college: string | null; role: string }[]).map((r) => ({ name: `${r.first_name} ${r.last_name}`, email: '', college: collegeLabel(r.college), role: roleLabel(r.role) }));
}

/** Ortaq saveBlob: Android/PWA-da faylı dərhal ləğv etmədən endirir (URL gec azad olunur) */
function exportCsv(groups: Group[]) {
  const header = ['Tədbir və ya müsabiqə', 'Ad', 'E-poçt', 'Kollec', 'Rol'].map(tx).join(';');
  const lines = groups.flatMap((g) => g.rows.map((r) => [g.label, r.name, r.email, r.college, r.role].map(cell).join(';')));
  void saveBlob('istirakcilar.csv', new Blob(['\uFEFF' + [header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' }));
}

function GroupSection({ group }: { group: Group }) {
  return (
    <section className="mb-8">
      <h2 className="mb-1 break-words text-lg font-bold">{group.label}</h2>
      {group.rows.length ? (
        <>
          <p className="mb-2 text-sm">{tx('Cəmi')}: {group.rows.length} · <button type="button" className="underline" onClick={() => exportCsv([group])}>{tx('CSV yüklə')}</button></p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr><th className="p-2">{tx('Ad')}</th><th className="p-2">{tx('E-poçt')}</th><th className="p-2">{tx('Kollec')}</th><th className="p-2">{tx('Rol')}</th></tr></thead>
              <tbody>{group.rows.map((r, i) => <tr key={i} className="border-t border-current/10"><td className="p-2">{r.name}</td><td className="whitespace-nowrap p-2">{r.email || '—'}</td><td className="p-2">{r.college}</td><td className="p-2">{r.role}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      ) : <p className="text-sm text-muted">{tx('Hələ qeydiyyat yoxdur')}</p>}
    </section>
  );
}

export default function Registrants() {
  const lang = useLang();
  useSeo(`${tx('İştirakçı siyahıları')} (admin)`, undefined, { noindex: true });
  /* Boş dəyər = hamısı */
  const [target, setTarget] = useState('');
  const groups = useAsync(async (): Promise<Group[]> => {
    const [events, projects] = localize(await Promise.all([eventsApi.list(), projectsApi.list()]));
    const options = [
      ...events.map((e) => ({ value: `event:${e.id}`, label: `${tx('Tədbir')} — ${e.title}` })),
      ...projects.filter((p) => p.kind === 'competition').map((p) => ({ value: `project:${p.id}`, label: `${tx('Müsabiqə')} — ${p.title}` })),
    ];
    return Promise.all(options.map(async (o) => ({ ...o, rows: await loadRows(o.value) })));
  }, [lang]);
  const shown = (groups.data ?? []).filter((g) => !target || g.value === target);
  const total = shown.reduce((n, g) => n + g.rows.length, 0);
  return (
    <>
      <PageHeader title={tx('İştirakçı siyahıları')} text={tx('Tədbir və müsabiqələrə qeydiyyatdan keçənlər.')} />
      {groups.loading ? <Skeleton className="h-32" /> : groups.error ? <ErrorState message={groups.error} onRetry={groups.reload} /> : !groups.data?.length ? (
        <EmptyState title={tx('Hələ tədbir və ya müsabiqə yoxdur')} text={tx('Əvvəlcə tədbir və ya müsabiqə əlavə edin: qeydiyyatdan keçənlər burada görünəcək.')} />
      ) : (
        <>
          <div className="mb-4 max-w-xl">
            <SelectField label={tx('Tədbir və ya müsabiqə')} value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="">{tx('Hamısı')}</option>
              {groups.data.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
            </SelectField>
          </div>
          {!target && total > 0 && (
            <p className="mb-6">{tx('Cəmi')}: {total} · <button type="button" className="underline" onClick={() => exportCsv(shown)}>{tx('Hamısını CSV yüklə')}</button></p>
          )}
          {shown.map((g) => <GroupSection key={g.value} group={g} />)}
        </>
      )}
    </>
  );
}
