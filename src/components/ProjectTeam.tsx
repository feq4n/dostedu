import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync } from '@/hooks/useAsync';
import { supabase } from '@/lib/supabase';

interface Member { first_name: string; last_name: string; college: string | null; role: string }
const COLLEGES: Record<string, string> = { az: 'ADPK', kz: 'Bukenov kolleci' };
const ROLES: Record<string, string> = { student: 'Tələbə', teacher: 'Müəllim', staff: 'Əməkdaş' };

async function load(projectId: string, signedIn: boolean) {
  if (!supabase) return { counts: {} as Record<string, number>, mine: false, team: [] as Member[] };
  const counts: Record<string, number> = {};
  const c = await supabase.rpc('project_member_counts');
  for (const r of (c.data ?? []) as { project_id: string; college: string | null; n: number }[]) {
    if (r.project_id === projectId) counts[r.college ?? ''] = Number(r.n);
  }
  if (!signedIn) return { counts, mine: false, team: [] };
  const [team, me] = await Promise.all([
    supabase.rpc('project_team', { p_project: projectId }),
    supabase.from('project_members').select('project_id').eq('project_id', projectId),
  ]);
  return { counts, mine: Boolean(me.data?.length), team: (team.data ?? []) as Member[] };
}

export function TeamPanel({ projectId, signedIn, competition = false }: { projectId: string; signedIn: boolean; competition?: boolean }) {
  const { data, reload } = useAsync(() => load(projectId, signedIn), [projectId, signedIn]);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  if (!data) return null;
  const toggle = async () => {
    if (!supabase) return;
    const res = data.mine
      ? await supabase.from('project_members').delete().eq('project_id', projectId)
      : await supabase.from('project_members').insert({ project_id: projectId });
    setFailed(Boolean(res.error));
    reload();
  };
  const summary = Object.entries(COLLEGES).map(([k, v]) => `${v}: ${data.counts[k] ?? 0}`).join(' · ');
  return (
    <div className="mt-3 text-sm">
      <p>{competition ? 'İştirakçılar' : 'Komanda'} — {summary}</p>
      {signedIn ? (
        <div className="mt-2 flex flex-wrap gap-4">
          <button type="button" className="underline" onClick={() => void toggle()}>{data.mine ? (competition ? 'Qeydiyyatı ləğv et' : 'Komandadan çıx') : (competition ? 'Qeydiyyatdan keç' : 'Komandaya qoşul')}</button>
          {data.team.length > 0 && <button type="button" className="underline" onClick={() => setOpen(!open)}>{open ? 'Üzvləri gizlət' : 'Üzvlərə bax'}</button>}
        </div>
      ) : <p className="mt-1"><Link to="/login" className="underline">Qoşulmaq üçün daxil olun</Link></p>}
      {failed && <p role="alert">Əməliyyat alınmadı</p>}
      {open && (
        <ul className="mt-2 grid gap-1">
          {data.team.map((m, i) => <li key={i} className="break-words">{m.first_name} {m.last_name} · {[ROLES[m.role], m.college && COLLEGES[m.college]].filter(Boolean).join(' · ')}</li>)}
        </ul>
      )}
    </div>
  );
}
