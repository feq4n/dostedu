import { useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { L, useLang } from '@/lib/lang';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Report { id: string; sender_id: string; sender_name: string; body: string; reason: string; status: 'open' | 'resolved'; created_at: string; message_id: string | null }

export default function Reports() {
  const lang = useLang();
  const dateLocale = lang === 'kk' ? 'kk-KZ' : lang === 'en' ? 'en-GB' : 'az-AZ';
  useSeo(L('Şikayətlər (admin)', 'Шағымдар (admin)', 'Reports (admin)'), undefined, { noindex: true });
  const [failed, setFailed] = useState(false);
  const { data, loading, error, reload, refresh } = useAsync(async () => {
    if (!supabase) return [] as Report[];
    const { data: rows, error: e } = await supabase.rpc('reported_messages');
    if (e) throw new Error(L('Şikayətləri yükləmək alınmadı', 'Шағымдарды жүктеу мүмкін болмады', 'Could not load reports'));
    return rows as Report[];
  }, []);
  const [note, setNote] = useState('');
  const restrict = async (uid: string, days: number) => {
    if (!supabase) return;
    if (days > 0 && !window.confirm(L(`Göndərən ${days} gün məhdudlaşdırılsın?`, `Жіберушіге ${days} күнге шектеу қойылсын ба?`, `Restrict this sender for ${days} days?`))) return;
    const res = await supabase.rpc('restrict_user', { p_user: uid, p_days: days });
    setNote(res.error
      ? L('Yalnız admin istifadəçini məhdudlaşdıra bilər', 'Пайдаланушыны тек әкімші шектей алады', 'Only an admin can restrict this user')
      : days > 0
        ? L(`İstifadəçi ${days} gün məhdudlaşdırıldı`, `Пайдаланушыға ${days} күнге шектеу қойылды`, `User restricted for ${days} days`)
        : L('Məhdudiyyət götürüldü', 'Шектеу алынып тасталды', 'Restriction removed'));
  };
  const resolve = async (id: string, del: boolean) => {
    if (!supabase) return;
    if (del && !window.confirm(L('Mesaj həmişəlik silinsin və şikayət bağlansın?', 'Хабарлама біржола жойылып, шағым жабылсын ба?', 'Permanently delete the message and close the report?'))) return;
    const res = await supabase.rpc('resolve_report', { p_id: id, p_delete_message: del });
    setFailed(Boolean(res.error));
    refresh();
  };
  return (
    <>
      <PageHeader title={L('Mesaj şikayətləri', 'Хабарламалар бойынша шағымдар', 'Message reports')} text={L('Yalnız şikayət edilmiş mesajlar görünür.', 'Мұнда тек шағым түскен хабарламалар көрсетіледі.', 'Only reported messages are shown.')} />
      {failed && <p role="alert">{L('Əməliyyat alınmadı', 'Әрекет орындалмады', 'Action failed')}</p>}
      {note && <p role="status" className="mb-3">{note}</p>}
      {loading ? <Skeleton className="h-32" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <ul className="grid gap-3">
          {data.map((r) => (
            <li key={r.id} className="rounded-2xl border border-current/10 p-4">
              <p className="text-sm opacity-70">{r.sender_name} · {new Date(r.created_at).toLocaleString(dateLocale)} · {r.status === 'open' ? L('Açıq', 'Ашық', 'Open') : L('Bağlanıb', 'Жабылды', 'Closed')}</p>
              <p className="mt-1 whitespace-pre-line break-words">{r.body}</p>
              {r.reason && <p className="mt-1 text-sm">{L('Səbəb:', 'Себебі:', 'Reason:')} {r.reason}</p>}
              {r.status === 'open' && (
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                  {r.message_id && <button type="button" className="underline" onClick={() => void resolve(r.id, true)}>{L('Mesajı sil və bağla', 'Хабарламаны жойып, жабу', 'Delete message and close')}</button>}
                  <button type="button" className="underline" onClick={() => void resolve(r.id, false)}>{L('Bağla', 'Жабу', 'Close')}</button>
                  <button type="button" className="underline" onClick={() => void restrict(r.sender_id, 7)}>{L('Göndərəni 7 gün məhdudlaşdır', 'Жіберушіні 7 күнге шектеу', 'Restrict sender for 7 days')}</button>
                  <button type="button" className="underline" onClick={() => void restrict(r.sender_id, 0)}>{L('Məhdudiyyəti götür', 'Шектеуді алып тастау', 'Remove restriction')}</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : <EmptyState title={L('Şikayət yoxdur', 'Шағымдар жоқ', 'No reports')} text={L('Yeni şikayətlər burada görünəcək.', 'Жаңа шағымдар осында көрсетіледі.', 'New reports will appear here.')} />}
    </>
  );
}
