import { useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Report { id: string; sender_id: string; sender_name: string; body: string; reason: string; status: 'open' | 'resolved'; created_at: string; message_id: string | null }

export default function Reports() {
  useSeo('Şikayətlər (admin)', undefined, { noindex: true });
  const [failed, setFailed] = useState(false);
  const { data, loading, error, reload, refresh } = useAsync(async () => {
    if (!supabase) return [] as Report[];
    const { data: rows, error: e } = await supabase.rpc('reported_messages');
    if (e) throw new Error('Şikayətləri yükləmək alınmadı');
    return rows as Report[];
  }, []);
  const [note, setNote] = useState('');
  const restrict = async (uid: string, days: number) => {
    if (!supabase) return;
    if (days > 0 && !window.confirm(`Göndərən ${days} gün məhdudlaşdırılsın?`)) return;
    const res = await supabase.rpc('restrict_user', { p_user: uid, p_days: days });
    setNote(res.error ? 'Yalnız admin istifadəçini məhdudlaşdıra bilər' : days > 0 ? `İstifadəçi ${days} gün məhdudlaşdırıldı` : 'Məhdudiyyət götürüldü');
  };
  const resolve = async (id: string, del: boolean) => {
    if (!supabase) return;
    if (del && !window.confirm('Mesaj həmişəlik silinsin və şikayət bağlansın?')) return;
    const res = await supabase.rpc('resolve_report', { p_id: id, p_delete_message: del });
    setFailed(Boolean(res.error));
    refresh();
  };
  return (
    <>
      <PageHeader title="Mesaj şikayətləri" text="Yalnız şikayət edilmiş mesajlar görünür." />
      {failed && <p role="alert">Əməliyyat alınmadı</p>}
      {note && <p role="status" className="mb-3">{note}</p>}
      {loading ? <Skeleton className="h-32" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <ul className="grid gap-3">
          {data.map((r) => (
            <li key={r.id} className="rounded-2xl border border-current/10 p-4">
              <p className="text-sm opacity-70">{r.sender_name} · {new Date(r.created_at).toLocaleString('az-AZ')} · {r.status === 'open' ? 'Açıq' : 'Bağlanıb'}</p>
              <p className="mt-1 whitespace-pre-line break-words">{r.body}</p>
              {r.reason && <p className="mt-1 text-sm">Səbəb: {r.reason}</p>}
              {r.status === 'open' && (
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                  {r.message_id && <button type="button" className="underline" onClick={() => void resolve(r.id, true)}>Mesajı sil və bağla</button>}
                  <button type="button" className="underline" onClick={() => void resolve(r.id, false)}>Bağla</button>
                  <button type="button" className="underline" onClick={() => void restrict(r.sender_id, 7)}>Göndərəni 7 gün məhdudlaşdır</button>
                  <button type="button" className="underline" onClick={() => void restrict(r.sender_id, 0)}>Məhdudiyyəti götür</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : <EmptyState title="Şikayət yoxdur" text="Yeni şikayətlər burada görünəcək." />}
    </>
  );
}
