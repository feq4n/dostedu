import { L, useLang } from '@/lib/lang';
import { useState, type FormEvent } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, SelectField, Skeleton } from '@/components/ui';

interface Ach { id: string; title: string }
interface Winner { user_id: string; place: string; profiles: { first_name: string; last_name: string } | null }
const field = 'rounded-lg border border-current/20 bg-transparent px-3 py-2';

export default function Winners() {
  useLang();
  useSeo(L('Qaliblər (admin)', 'Жеңімпаздар (admin)', 'Winners (admin)'), undefined, { noindex: true });
  const [ach, setAch] = useState('');
  const [message, setMessage] = useState('');
  const list = useAsync(async () => {
    if (!supabase) return [] as Ach[];
    const { data, error } = await supabase.from('achievements').select('id,title').order('created_at', { ascending: false });
    if (error) throw new Error(L('Yükləmək alınmadı', 'Жүктеу мүмкін болмады', 'Could not load achievements'));
    return data as Ach[];
  }, []);
  const winners = useAsync(async () => {
    if (!supabase || !ach) return [] as Winner[];
    const { data, error } = await supabase.from('achievement_winners').select('user_id, place, profiles(first_name,last_name)').eq('achievement_id', ach);
    if (error) throw new Error(L('Qalibləri yükləmək alınmadı', 'Жеңімпаздарды жүктеу мүмкін болмады', 'Could not load winners'));
    return data as unknown as Winner[];
  }, [ach]);
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = new FormData(form);
    if (!supabase) return;
    const res = await supabase.rpc('add_achievement_winner', { p_achievement: ach, p_email: String(v.get('email')), p_place: String(v.get('place') ?? '') });
    setMessage(res.error ? L('Əlavə olunmadı: e-poçtu yoxlayın', 'Қосылмады: электрондық поштаны тексеріңіз', 'Not added: check the email') : L('Qalib əlavə edildi', 'Жеңімпаз қосылды', 'Winner added'));
    if (!res.error) { form.reset(); winners.reload(); }
  };
  const remove = async (uid: string) => {
    if (!supabase || !window.confirm(L('Qalib siyahıdan silinsin?', 'Жеңімпаз тізімнен жойылсын ба?', 'Remove this winner from the list?'))) return;
    const res = await supabase.from('achievement_winners').delete().eq('achievement_id', ach).eq('user_id', uid);
    setMessage(res.error ? L('Silmək alınmadı', 'Жою мүмкін болмады', 'Could not remove winner') : '');
    winners.reload();
  };
  return (
    <>
      <PageHeader title={L("Qaliblər", "Жеңімпаздар", "Winners")} text={L("Nailiyyətə qalib və ya iştirakçı əlavə edin. Ad yalnız şəxs razılıq verdikdə ictimai göstərilir.", "Жетістікке жеңімпаз немесе қатысушы қосыңыз. Аты тек адамның келісімімен жарияланады.", "Add a winner or participant to an achievement. Names are shown publicly only with the person’s consent.")} />
      {list.loading ? <Skeleton className="h-12" /> : list.error ? <ErrorState message={list.error} onRetry={list.reload} /> : !list.data?.length ? (
        <EmptyState title={L("Hələ nailiyyət yoxdur", "Әзірге жетістік жоқ", "No achievements yet")} text={L("Əvvəlcə “Nailiyyətlər” bölməsində nailiyyət əlavə edin.", "Алдымен “Жетістіктер” бөлімінде жетістік қосыңыз.", "Add an achievement in the Achievements section first.")} />
      ) : (
        <div className="mb-4 max-w-xl">
          <SelectField label={L("Nailiyyət", "Жетістік", "Achievement")} value={ach} onChange={(e) => { setAch(e.target.value); setMessage(''); }}>
            <option value="">{L("Nailiyyət seçin…", "Жетістікті таңдаңыз…", "Select an achievement…")}</option>
            {list.data.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </SelectField>
        </div>
      )}
      {ach && (
        <>
          <form onSubmit={add} className="mb-4 flex flex-wrap gap-2">
            <input name="email" type="email" required placeholder={L("E-poçt", "Электрондық пошта", "Email")} aria-label={L("E-poçt", "Электрондық пошта", "Email")} className={field} />
            <input name="place" maxLength={40} placeholder={L("Yer (məs. 1-ci)", "Орын (мысалы, 1-орын)", "Place (e.g. 1st)")} aria-label={L("Yer", "Орын", "Place")} className={field} />
            <button className={field}>{L("Əlavə et", "Қосу", "Add")}</button>
          </form>
          {message && <p role="status" className="mb-3">{message}</p>}
          {winners.error ? <ErrorState message={winners.error} onRetry={winners.reload} /> : winners.data?.length ? (
            <ul className="grid gap-2">
              {winners.data.map((w) => <li key={w.user_id}>{w.place && `${w.place}: `}{w.profiles ? `${w.profiles.first_name} ${w.profiles.last_name}` : w.user_id} · <button type="button" className="underline" onClick={() => void remove(w.user_id)}>{L("Sil", "Жою", "Remove")}</button></li>)}
            </ul>
          ) : <EmptyState title={L("Hələ qalib yoxdur", "Әзірге жеңімпаз жоқ", "No winners yet")} text={L("Əlavə olunanlar burada görünəcək.", "Қосылғандар осында көрсетіледі.", "Added winners will appear here.")} />}
        </>
      )}
    </>
  );
}
