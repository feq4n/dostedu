import { useState, type FormEvent } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, SelectField, Skeleton } from '@/components/ui';

interface Ach { id: string; title: string }
interface Winner { user_id: string; place: string; profiles: { first_name: string; last_name: string } | null }
const field = 'rounded-lg border border-current/20 bg-transparent px-3 py-2';

export default function Winners() {
  useSeo('Qaliblər (admin)', undefined, { noindex: true });
  const [ach, setAch] = useState('');
  const [message, setMessage] = useState('');
  const list = useAsync(async () => {
    if (!supabase) return [] as Ach[];
    const { data, error } = await supabase.from('achievements').select('id,title').order('created_at', { ascending: false });
    if (error) throw new Error('Yükləmək alınmadı');
    return data as Ach[];
  }, []);
  const winners = useAsync(async () => {
    if (!supabase || !ach) return [] as Winner[];
    const { data, error } = await supabase.from('achievement_winners').select('user_id, place, profiles(first_name,last_name)').eq('achievement_id', ach);
    if (error) throw new Error('Qalibləri yükləmək alınmadı');
    return data as unknown as Winner[];
  }, [ach]);
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = new FormData(form);
    if (!supabase) return;
    const res = await supabase.rpc('add_achievement_winner', { p_achievement: ach, p_email: String(v.get('email')), p_place: String(v.get('place') ?? '') });
    setMessage(res.error ? 'Əlavə olunmadı: e-poçtu yoxlayın' : 'Qalib əlavə edildi');
    if (!res.error) { form.reset(); winners.reload(); }
  };
  const remove = async (uid: string) => {
    if (!supabase || !window.confirm('Qalib siyahıdan silinsin?')) return;
    const res = await supabase.from('achievement_winners').delete().eq('achievement_id', ach).eq('user_id', uid);
    setMessage(res.error ? 'Silmək alınmadı' : '');
    winners.reload();
  };
  return (
    <>
      <PageHeader title="Qaliblər" text="Nailiyyətə qalib və ya iştirakçı əlavə edin. Ad yalnız şəxs razılıq verdikdə ictimai göstərilir." />
      {list.loading ? <Skeleton className="h-12" /> : list.error ? <ErrorState message={list.error} onRetry={list.reload} /> : !list.data?.length ? (
        <EmptyState title="Hələ nailiyyət yoxdur" text="Əvvəlcə “Nailiyyətlər” bölməsində nailiyyət əlavə edin." />
      ) : (
        <div className="mb-4 max-w-xl">
          <SelectField label="Nailiyyət" value={ach} onChange={(e) => { setAch(e.target.value); setMessage(''); }}>
            <option value="">Nailiyyət seçin…</option>
            {list.data.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </SelectField>
        </div>
      )}
      {ach && (
        <>
          <form onSubmit={add} className="mb-4 flex flex-wrap gap-2">
            <input name="email" type="email" required placeholder="E-poçt" aria-label="E-poçt" className={field} />
            <input name="place" maxLength={40} placeholder="Yer (məs. 1-ci)" aria-label="Yer" className={field} />
            <button className={field}>Əlavə et</button>
          </form>
          {message && <p role="status" className="mb-3">{message}</p>}
          {winners.error ? <ErrorState message={winners.error} onRetry={winners.reload} /> : winners.data?.length ? (
            <ul className="grid gap-2">
              {winners.data.map((w) => <li key={w.user_id}>{w.place && `${w.place}: `}{w.profiles ? `${w.profiles.first_name} ${w.profiles.last_name}` : w.user_id} · <button type="button" className="underline" onClick={() => void remove(w.user_id)}>Sil</button></li>)}
            </ul>
          ) : <EmptyState title="Hələ qalib yoxdur" text="Əlavə olunanlar burada görünəcək." />}
        </>
      )}
    </>
  );
}
