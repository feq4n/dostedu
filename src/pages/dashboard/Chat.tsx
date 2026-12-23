import { L, useLang } from '@/lib/lang';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { localeOf } from '@/lib/ui18n';
import { supabase } from '@/lib/supabase';
import { loadFriendships } from '@/pages/dashboard/Friends';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Msg { id: string; sender_id: string; recipient_id: string; body: string; created_at: string }

export default function Chat() {
  useLang();
  useSeo(L('Mesajlar', 'Хабарламалар', 'Messages'), undefined, { noindex: true });
  const { id = '' } = useParams();
  const [note, setNote] = useState('');
  const { data, loading, error, reload, refresh } = useAsync(async () => {
    if (!supabase || !/^[0-9a-f-]{36}$/i.test(id)) return { friend: null, messages: [] as Msg[] };
    const friend = (await loadFriendships()).find((f) => f.other_id === id && f.status === 'accepted');
    if (!friend) return { friend: null, messages: [] as Msg[] };
    const { data: auth } = await supabase.auth.getUser();
    const me = auth.user?.id;
    if (!me) return { friend: null, messages: [] as Msg[] };
    // Yalnız mənimlə bu dost arasındakı yazışma; ən son 200 mesaj (yeni → köhnə seçilir, sonra düzülür)
    const { data: rows, error: e } = await supabase.from('direct_messages').select('*')
      .or(`and(sender_id.eq.${me},recipient_id.eq.${id}),and(sender_id.eq.${id},recipient_id.eq.${me})`)
      .order('created_at', { ascending: false }).limit(200);
    if (e) throw new Error(L('Mesajları yükləmək alınmadı', 'Хабарламаларды жүктеу мүмкін болмады', 'Could not load messages'));
    void supabase.rpc('mark_messages_read', { p_other: id });
    return { friend, messages: [...(rows as Msg[])].reverse() };
  }, [id]);
  // Səssiz yeniləmə: skelet göstərilmir, yazılmaqda olan mesaj itmir
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) refresh(); }, 15000);
    return () => clearInterval(t);
  }, [refresh]);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = String(new FormData(form).get('body')).trim();
    if (!supabase || !body) return;
    const res = await supabase.rpc('send_message', { p_to: id, p_body: body });
    setNote(res.error ? L('Göndərilmədi (çox sürətli yazırsınız və ya dostluq yoxdur)', 'Жіберілмеді (тым жылдам жазып жатырсыз немесе достық жоқ)', 'Not sent (you are typing too fast or you are not friends)') : '');
    if (!res.error) { form.reset(); refresh(); }
  };
  const report = async (mid: string) => {
    const reason = window.prompt(L('Şikayət səbəbi (istəyə görə)', 'Шағым себебі (міндетті емес)', 'Reason for report (optional)'));
    if (reason === null || !supabase) return;
    const res = await supabase.rpc('report_message', { p_message: mid, p_reason: reason });
    setNote(res.error ? L('Şikayət göndərilmədi', 'Шағым жіберілмеді', 'Report not sent') : L('Şikayət moderatorlara göndərildi', 'Шағым модераторларға жіберілді', 'Report sent to moderators'));
  };
  return (
    <>
      <PageHeader title={data?.friend ? `${data.friend.first_name} ${data.friend.last_name}` : L('Mesajlar', 'Хабарламалар', 'Messages')} text={L('Yalnız dostlar bir-birinə yaza bilər.', 'Тек достар бір-біріне жаза алады.', 'Only friends can message each other.')} />
      <p className="mb-3"><Link to="/dashboard/friends" className="underline">{L('← Dostlarım', '← Достарым', '← My friends')}</Link></p>
      {loading ? <Skeleton className="h-48" /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.friend ? (
        <EmptyState title={L('Söhbət əlçatan deyil', 'Чат қолжетімсіз', 'Chat unavailable')} text={L('Bu şəxslə dostluq yoxdur.', 'Бұл адаммен достық жоқ.', 'You are not friends with this person.')} />
      ) : (
        <>
          <ul className="mb-4 grid gap-2" aria-live="polite">
            {data.messages.map((m) => (
              <li key={m.id} className={`max-w-[85%] rounded-2xl border border-current/10 p-3 ${m.sender_id === id ? '' : 'ml-auto'}`}>
                <p className="whitespace-pre-line break-words">{m.body}</p>
                <p className="mt-1 text-xs opacity-60">{new Date(m.created_at).toLocaleString(localeOf())}{m.sender_id === id && <> · <button type="button" className="underline" onClick={() => void report(m.id)}>{L('Şikayət et', 'Шағымдану', 'Report')}</button></>}</p>
              </li>
            ))}
          </ul>
          {note && <p role="status" className="mb-2">{note}</p>}
          <form onSubmit={send} className="flex gap-2">
            <input name="body" required maxLength={2000} aria-label={L('Mesaj', 'Хабарлама', 'Message')} placeholder={L('Mesaj yazın…', 'Хабарлама жазыңыз…', 'Write a message…')} className="min-w-0 flex-1 rounded-lg border border-current/20 bg-transparent px-3 py-2" />
            <button className="rounded-lg border border-current/20 px-3 py-2">{L('Göndər', 'Жіберу', 'Send')}</button>
          </form>
        </>
      )}
    </>
  );
}
