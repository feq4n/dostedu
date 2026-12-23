import { L } from '@/lib/lang';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync } from '@/hooks/useAsync';
import { useText } from '@/services/siteConfig';
import { useSeo } from '@/hooks/useSeo';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

export interface Friendship { id: string; other_id: string; first_name: string; last_name: string; college: string | null; role: string; status: 'pending' | 'accepted'; incoming: boolean; unread: number }
const COLLEGES: Record<string, string> = { az: 'college.shortAz', kz: 'college.shortKz' };

export async function loadFriendships(): Promise<Friendship[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('my_friendships');
  if (error) throw new Error(L('Dostları yükləmək alınmadı', 'Достарды жүктеу мүмкін болмады', 'Could not load friends'));
  return data as Friendship[];
}

export default function Friends() {
  const t = useText();
  useSeo(t('friends.title'), undefined, { noindex: true });
  const { data, loading, error, reload, refresh } = useAsync(loadFriendships, []);
  const blocks = useAsync(async () => (supabase ? ((await supabase.rpc('my_blocks')).data ?? []) as { blocked_id: string; first_name: string; last_name: string }[] : []), []);
  const [failed, setFailed] = useState(false);
  // Əməliyyatdan sonra siyahı səssiz yenilənir (səhifə skelet göstərib yanıb-sönmür)
  const act = async (run: () => PromiseLike<{ error: unknown }>) => {
    const res = await run();
    setFailed(Boolean(res.error));
    refresh();
  };
  const block = (id: string) => window.confirm(t('friends.confirmBlock')) ? act(() => supabase!.rpc('block_user', { p_user: id })).then(blocks.refresh) : undefined;
  const unblock = (id: string) => act(() => supabase!.from('blocks').delete().eq('blocked_id', id)).then(blocks.refresh);
  const respond = (id: string, accept: boolean) => act(() => supabase!.rpc('respond_friend_request', { p_id: id, p_accept: accept }));
  const remove = (id: string) => act(() => supabase!.from('friendships').delete().eq('id', id));
  const removeFriend = (id: string) => window.confirm(t('friends.confirmRemove')) ? remove(id) : undefined;
  const label = (f: Friendship) => `${f.first_name} ${f.last_name} · ${[t(`role.${f.role}`), f.college && t(COLLEGES[f.college] ?? '')].filter(Boolean).join(' · ')}`;
  const incoming = data?.filter((f) => f.status === 'pending' && f.incoming) ?? [];
  const outgoing = data?.filter((f) => f.status === 'pending' && !f.incoming) ?? [];
  const friends = data?.filter((f) => f.status === 'accepted') ?? [];
  return (
    <>
      <PageHeader title={t('friends.title')} text={t('friends.text')} />
      {failed && <p role="alert" className="mb-3">{t('friends.failed')}</p>}
      {blocks.data && blocks.data.length > 0 && (
        <section className="mb-6"><h2 className="mb-2 text-lg font-bold">{t('friends.blocked')}</h2><ul className="grid gap-2">
          {blocks.data.map((b) => <li key={b.blocked_id}>{b.first_name} {b.last_name} · <button type="button" className="underline" onClick={() => void unblock(b.blocked_id)}>{t('friends.unblock')}</button></li>)}
        </ul></section>
      )}
      {loading ? <Skeleton className="h-32" /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? (
        <EmptyState title={t('friends.empty')} text={t('friends.emptyText')} />
      ) : (
        <div className="grid gap-6">
          {incoming.length > 0 && <section><h2 className="mb-2 text-lg font-bold">{t('friends.incoming')}</h2><ul className="grid gap-2">
            {incoming.map((f) => <li key={f.id} className="break-words">{label(f)} · <button type="button" className="underline" onClick={() => void respond(f.id, true)}>{t('friends.accept')}</button> · <button type="button" className="underline" onClick={() => void respond(f.id, false)}>{t('friends.reject')}</button></li>)}
          </ul></section>}
          {friends.length > 0 && <section><h2 className="mb-2 text-lg font-bold">{t('friends.list')}</h2><ul className="grid gap-2">
            {friends.map((f) => <li key={f.id} className="break-words">{label(f)} · <Link to={`/dashboard/chat/${f.other_id}`} className="underline">{t('friends.write')}{f.unread > 0 && ` (${f.unread} ${t('friends.new')})`}</Link> · <button type="button" className="underline" onClick={() => void removeFriend(f.id)}>{t('friends.remove')}</button> · <button type="button" className="underline" onClick={() => void block(f.other_id)}>{t('friends.block')}</button></li>)}
          </ul></section>}
          {outgoing.length > 0 && <section><h2 className="mb-2 text-lg font-bold">{t('friends.outgoing')}</h2><ul className="grid gap-2">
            {outgoing.map((f) => <li key={f.id} className="break-words">{label(f)} · <button type="button" className="underline" onClick={() => void remove(f.id)}>{t('friends.cancel')}</button></li>)}
          </ul></section>}
        </div>
      )}
    </>
  );
}
