import { useState, type FormEvent } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Sub { id: string; title: string; description: string; status: 'pending' | 'approved' | 'rejected'; note: string; created_at: string }
const STATUS = { pending: 'Gözləyir', approved: 'Təsdiqləndi', rejected: 'Rədd edildi' } as const;
const field = 'rounded-lg border border-current/20 bg-transparent px-3 py-2';

async function load(admin: boolean): Promise<Sub[]> {
  if (!supabase) return [];
  let query = supabase.from('project_submissions').select('*').order('created_at', { ascending: false });
  if (admin) {
    query = query.eq('status', 'pending');
  } else {
    // Redaktor/admin üçün RLS bütün təqdimləri qaytarır; "Layihəmi təqdim et" səhifəsində yalnız özünküləri göstər.
    const { data: auth } = await supabase.auth.getUser();
    query = query.eq('user_id', auth.user?.id ?? '');
  }
  const { data, error } = await query;
  if (error) throw new Error('Təqdimləri yükləmək alınmadı');
  return data as Sub[];
}

function Page({ admin }: { admin: boolean }) {
  const { data, loading, error, reload } = useAsync(() => load(admin), [admin]);
  const [message, setMessage] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = new FormData(form);
    if (!supabase) return;
    const res = await supabase.from('project_submissions').insert({ title: String(v.get('title')).trim(), description: String(v.get('description')).trim() });
    setMessage(res.error ? 'Göndərilmədi: başlıq və təsvir ən azı 3 simvol olmalıdır, gözləyən təqdim sayı 5-dən çox ola bilməz' : 'Layihə təqdim edildi, koordinator baxacaq');
    if (!res.error) { form.reset(); reload(); }
  };
  const review = async (id: string, approve: boolean) => {
    if (!supabase) return;
    let note = '';
    if (!approve) {
      // "Ləğv et" (null) rədd etməni dayandırır: səbəb boş buraxılıbsa, yalnız "OK" ilə rədd edilir.
      const reason = window.prompt('Rədd səbəbi (istəyə görə)');
      if (reason === null) return;
      note = reason;
    }
    const res = await supabase.rpc('review_project_submission', { p_id: id, p_approve: approve, p_note: note });
    setMessage(res.error ? 'Əməliyyat alınmadı' : approve ? 'Təsdiqləndi və layihələrdə dərc edildi' : 'Rədd edildi');
    reload();
  };
  const withdraw = async (id: string) => {
    if (!supabase) return;
    const res = await supabase.from('project_submissions').delete().eq('id', id);
    setMessage(res.error ? 'Geri götürmək alınmadı' : '');
    reload();
  };
  return (
    <>
      <PageHeader title={admin ? 'Layihə təqdimləri' : 'Layihəmi təqdim et'} text={admin ? 'Gözləyən təqdimlərə baxın.' : 'Layihə ideyanızı göndərin, koordinator təsdiqləsin.'} />
      {!admin && (
        <form onSubmit={submit} className="mb-4 grid gap-2">
          <input name="title" required minLength={3} maxLength={150} placeholder="Layihənin adı" aria-label="Layihənin adı" className={field} />
          <textarea name="description" required minLength={3} maxLength={4000} rows={4} placeholder="Təsvir" aria-label="Təsvir" className={field} />
          <button className={field}>Göndər</button>
        </form>
      )}
      {message && <p role="status" className="mb-3">{message}</p>}
      {loading ? <Skeleton className="h-32" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <ul className="grid gap-3">
          {data.map((s) => (
            <li key={s.id} className="rounded-2xl border border-current/10 p-4">
              <p className="break-words font-semibold">{s.title}</p>
              <p className="whitespace-pre-line break-words">{s.description}</p>
              {!admin && <p className="mt-2 text-sm">Status: {STATUS[s.status]}{s.note && ` — ${s.note}`}</p>}
              <div className="mt-2 flex gap-4">
                {admin && <><button type="button" className="underline" onClick={() => void review(s.id, true)}>Təsdiq et</button>
                  <button type="button" className="underline" onClick={() => void review(s.id, false)}>Rədd et</button></>}
                {!admin && s.status === 'pending' && <button type="button" className="underline" onClick={() => void withdraw(s.id)}>Geri götür</button>}
              </div>
            </li>
          ))}
        </ul>
      ) : <EmptyState title={admin ? 'Gözləyən təqdim yoxdur' : 'Hələ təqdim yoxdur'} text={admin ? 'Yeni təqdimlər burada görünəcək.' : 'Göndərdiyiniz layihələr burada görünəcək.'} />}
    </>
  );
}
export const MySubmissions = () => { useSeo('Layihə təqdimi', undefined, { noindex: true }); return <Page admin={false} />; };
export const AdminSubmissions = () => { useSeo('Layihə təqdimləri (admin)', undefined, { noindex: true }); return <Page admin />; };
