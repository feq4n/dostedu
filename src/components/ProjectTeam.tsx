import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync } from '@/hooks/useAsync';
import { supabase } from '@/lib/supabase';
import { colleges, roleLabels } from '@/utils/labels';
import { useT } from '@/lib/ui18n';

interface Member { first_name: string; last_name: string; college: string | null; role: string }

async function currentUserId(): Promise<string> {
  if (!supabase) return '';
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? '';
}

async function load(projectId: string, signedIn: boolean) {
  if (!supabase) return { counts: {} as Record<string, number>, mine: false, team: [] as Member[] };
  const counts: Record<string, number> = {};
  const c = await supabase.rpc('project_member_counts');
  for (const r of (c.data ?? []) as { project_id: string; college: string | null; n: number }[]) {
    if (r.project_id === projectId) counts[r.college ?? ''] = Number(r.n);
  }
  if (!signedIn) return { counts, mine: false, team: [] };
  const uid = await currentUserId();
  // Redaktor/admin üçün RLS bütün üzvləri qaytarır; ona görə "mənim üzvlüyüm" mütləq user_id ilə süzülür.
  const [team, me] = await Promise.all([
    supabase.rpc('project_team', { p_project: projectId }),
    supabase.from('project_members').select('project_id').eq('project_id', projectId).eq('user_id', uid),
  ]);
  return { counts, mine: Boolean(uid) && Boolean(me.data?.length), team: (team.data ?? []) as Member[] };
}

export function TeamPanel({ projectId, signedIn, competition = false }: { projectId: string; signedIn: boolean; competition?: boolean }) {
  const t = useT();
  const { data, reload } = useAsync(() => load(projectId, signedIn), [projectId, signedIn]);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  if (!data) return null;
  const toggle = async () => {
    if (!supabase) return;
    const uid = await currentUserId();
    if (!uid) { setFailed(true); return; }
    // Çıxarkən yalnız öz sətrini sil: redaktor/admin silmə icazəsinə malikdir, filtr olmasa bütün üzvləri silərdi.
    const res = data.mine
      ? await supabase.from('project_members').delete().eq('project_id', projectId).eq('user_id', uid)
      : await supabase.from('project_members').insert({ project_id: projectId });
    setFailed(Boolean(res.error));
    reload();
  };
  const summary = Object.entries(colleges).map(([k, v]) => `${v}: ${data.counts[k] ?? 0}`).join(' · ');
  return (
    <div className="mt-3 text-sm">
      <p>{competition ? t('team.participants') : t('team.team')} — {summary}</p>
      {signedIn ? (
        <div className="mt-2 flex flex-wrap gap-4">
          <button type="button" className="underline" onClick={() => void toggle()}>{data.mine ? (competition ? t('team.cancelRegistration') : t('team.leave')) : (competition ? t('team.register') : t('team.join'))}</button>
          {data.team.length > 0 && <button type="button" className="underline" onClick={() => setOpen(!open)}>{open ? t('team.hide') : t('team.view')}</button>}
        </div>
      ) : <p className="mt-1"><Link to="/login" className="underline">{t('team.login')}</Link></p>}
      {failed && <p role="alert">{t('team.actionError')}</p>}
      {open && (
        <ul className="mt-2 grid gap-1">
          {data.team.map((m, i) => <li key={i} className="break-words">{m.first_name} {m.last_name} · {[roleLabels[m.role as keyof typeof roleLabels], m.college && colleges[m.college as keyof typeof colleges]].filter(Boolean).join(' · ')}</li>)}
        </ul>
      )}
    </div>
  );
}
