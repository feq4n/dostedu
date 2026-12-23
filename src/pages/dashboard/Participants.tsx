import { L, useLang } from '@/lib/lang';
import { formatInterests } from '@/lib/interests';
import { useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { loadFriendships } from '@/pages/dashboard/Friends';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Row { id: string; first_name: string; last_name: string; college: string | null; role: string; interests: string }
const COLLEGES: Record<string, string> = { az: 'ADPK', get kz() { return L('Bukenov kolleci', 'Бөкенов колледжі', 'Bukenov College'); } };
const ROLES: Record<string, string> = { get student() { return L('Tələbə', 'Студент', 'Student'); }, get teacher() { return L('Müəllim', 'Оқытушы', 'Teacher'); }, get staff() { return L('Əməkdaş', 'Қызметкер', 'Staff member'); }, get editor() { return L('Koordinator', 'Үйлестіруші', 'Coordinator'); }, get admin() { return L('Admin', 'Әкімші', 'Admin'); } };

async function load() {
  if (!supabase) return { rows: [] as Row[], visible: false, achievements: false, uid: '', related: new Map<string, boolean>() };
  const { data: auth } = await supabase.auth.getUser();
  const uid = auth.user?.id ?? '';
  const [list, me, friendships] = await Promise.all([
    supabase.rpc('directory_list'),
    supabase.from('profiles').select('show_in_directory, achievements_public').eq('id', uid).single(),
    loadFriendships().catch(() => []),
  ]);
  if (list.error || me.error) throw new Error(L('Siyahını yükləmək alınmadı', 'Тізімді жүктеу мүмкін болмады', 'Could not load the list'));
  return { rows: (list.data ?? []) as Row[], visible: Boolean(me.data?.show_in_directory), achievements: Boolean(me.data?.achievements_public), uid, related: new Map(friendships.map((f) => [f.other_id, f.status === 'accepted'])) };
}

export default function Participants() {
  useLang();
  useSeo(L('İştirakçılar', 'Қатысушылар', 'Participants'), undefined, { noindex: true });
  const { data, loading, error, reload, refresh } = useAsync(load, []);
  const [saveError, setSaveError] = useState('');
  const [role, setRole] = useState('');
  // Əməliyyatdan sonra siyahı səssiz yenilənir: skelet göstərilmir, seçilmiş rol filtri və səhifə yerində qalır
  const addFriend = async (id: string) => {
    if (!supabase) return;
    const res = await supabase.rpc('send_friend_request', { p_user: id });
    setSaveError(res.error ? L('İstək göndərilmədi (artıq göndərilib və ya limit dolub)', 'Сұрау жіберілмеді (бұрын жіберілген немесе шек толды)', 'Request not sent (already sent or limit reached)') : '');
    refresh();
  };
  const toggle = async (value: boolean, column: 'show_in_directory' | 'achievements_public' = 'show_in_directory') => {
    if (!supabase || !data) return;
    const res = await supabase.from('profiles').update({ [column]: value }).eq('id', data.uid);
    setSaveError(res.error ? L('Dəyişikliyi saxlamaq alınmadı', 'Өзгерісті сақтау мүмкін болмады', 'Could not save the change') : '');
    refresh();
  };
  const shown = (data?.rows ?? []).filter((r) => !role || r.role === role);
  return (
    <>
      <PageHeader title={L('İştirakçılar', 'Қатысушылар', 'Participants')} text={L('Hər iki kolleci birləşdirən iştirakçı siyahısı.', 'Екі колледжді біріктіретін қатысушылар тізімі.', 'A participant list joining both colleges.')} />
      {loading ? <Skeleton className="h-48" /> : error || !data ? <ErrorState message={error ?? ''} onRetry={reload} /> : (
        <>
          <label className="mb-4 flex items-center gap-2">
            <input type="checkbox" checked={data.visible} onChange={(e) => void toggle(e.target.checked)} />
            {L('Adım, kollecim, rolum və maraqlarım siyahıda görünsün', 'Атым, колледжім, рөлім және қызығушылықтарым тізімде көрінсін', 'Show my name, college, role and interests in the list')}
          </label>
          <label className="mb-4 flex items-center gap-2">
            <input type="checkbox" checked={data.achievements} onChange={(e) => void toggle(e.target.checked, 'achievements_public')} />
            {L('Nailiyyətlər səhifəsində adım ictimai göstərilsin', 'Жетістіктер бетінде атым жария көрсетілсін', 'Show my name publicly on the achievements page')}
          </label>
          {saveError && <p role="alert">{saveError}</p>}
          <div role="group" aria-label={L('Rol üzrə bölmələr', 'Рөл бойынша бөлімдер', 'Filter by role')} className="mb-4 flex flex-wrap gap-2">
            {[['', L('Hamısı', 'Барлығы', 'All')], ['student', L('Tələbələr', 'Студенттер', 'Students')], ['teacher', L('Müəllimlər', 'Оқытушылар', 'Teachers')], ['staff', L('Əməkdaşlar', 'Қызметкерлер', 'Staff')]].map(([v, label]) => (
              <button key={v} type="button" aria-pressed={role === v} onClick={() => setRole(v)} className={`rounded-full border border-current/20 px-3 py-1 text-sm ${role === v ? 'font-semibold underline' : ''}`}>{label}</button>
            ))}
          </div>
          {shown.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {shown.map((r) => (
                <li key={r.id} className="rounded-2xl border border-current/10 p-4">
                  <p className="break-words font-semibold">{r.first_name} {r.last_name}</p>
                  <p className="text-sm opacity-70">{[ROLES[r.role], r.college && COLLEGES[r.college]].filter(Boolean).join(' · ')}</p>
                  {r.id !== data.uid && (data.related.has(r.id)
                    ? <p className="mt-2 text-sm opacity-70">{data.related.get(r.id) ? L('Dostdur', 'Досыңыз', 'Friend') : L('İstək göndərilib', 'Сұрау жіберілді', 'Request sent')}</p>
                    : <button type="button" className="mt-2 text-sm underline" onClick={() => void addFriend(r.id)}>{L('Dost əlavə et', 'Досқа қосу', 'Add friend')}</button>)}
                  {r.interests && <p className="mt-2 break-words text-sm">{formatInterests(r.interests)}</p>}
                </li>
              ))}
            </ul>
          ) : <EmptyState title={L('Siyahı hələ boşdur', 'Тізім әзірге бос', 'The list is still empty')} text={L('Razılıq verən iştirakçılar burada görünəcək.', 'Келісім берген қатысушылар осында көрінеді.', 'Participants who opt in will appear here.')} />}
        </>
      )}
    </>
  );
}
