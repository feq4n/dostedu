import { useState, type FormEvent } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { useT } from '@/lib/ui18n';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Sub { id: string; title: string; description: string; status: 'pending' | 'approved' | 'rejected'; note: string; created_at: string }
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
  if (error) throw error;
  return data as Sub[];
}

function Page({ admin }: { admin: boolean }) {
  const t = useT();
  const { data, loading, error, reload } = useAsync(() => load(admin), [admin]);
  const [message, setMessage] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = new FormData(form);
    if (!supabase) return;
    const res = await supabase.from('project_submissions').insert({ title: String(v.get('title')).trim(), description: String(v.get('description')).trim() });
    setMessage(res.error ? t('submission.sendError') : t('submission.sent'));
    if (!res.error) { form.reset(); reload(); }
  };
  const review = async (id: string, approve: boolean) => {
    if (!supabase) return;
    let note = '';
    if (!approve) {
      // "Ləğv et" (null) rədd etməni dayandırır: səbəb boş buraxılıbsa, yalnız "OK" ilə rədd edilir.
      const reason = window.prompt(t('submission.rejectReason'));
      if (reason === null) return;
      note = reason;
    }
    const res = await supabase.rpc('review_project_submission', { p_id: id, p_approve: approve, p_note: note });
    setMessage(res.error ? t('submission.actionError') : approve ? t('submission.published') : t('submission.rejected'));
    reload();
  };
  const withdraw = async (id: string) => {
    if (!supabase) return;
    const res = await supabase.from('project_submissions').delete().eq('id', id);
    setMessage(res.error ? t('submission.actionError') : '');
    reload();
  };
  return (
    <>
      <PageHeader title={admin ? t('submission.adminTitle') : t('submission.title')} text={admin ? t('submission.adminText') : t('submission.text')} />
      {!admin && (
        <form onSubmit={submit} className="mb-4 grid gap-2">
          <input name="title" required minLength={3} maxLength={150} placeholder={t('submission.name')} aria-label={t('submission.name')} className={field} />
          <textarea name="description" required minLength={3} maxLength={4000} rows={4} placeholder={t('submission.description')} aria-label={t('submission.description')} className={field} />
          <button className={field}>{t('submission.send')}</button>
        </form>
      )}
      {message && <p role="status" className="mb-3">{message}</p>}
      {loading ? <Skeleton className="h-32" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <ul className="grid gap-3">
          {data.map((s) => (
            <li key={s.id} className="rounded-2xl border border-current/10 p-4">
              <p className="break-words font-semibold">{s.title}</p>
              <p className="whitespace-pre-line break-words">{s.description}</p>
              {!admin && <p className="mt-2 text-sm">{t('submission.status')}: {t(s.status === 'pending' ? 'submission.pending' : s.status === 'approved' ? 'submission.approved' : 'submission.rejected')}{s.note && ` — ${s.note}`}</p>}
              <div className="mt-2 flex gap-4">
                {admin && <><button type="button" className="underline" onClick={() => void review(s.id, true)}>{t('submission.approve')}</button>
                  <button type="button" className="underline" onClick={() => void review(s.id, false)}>{t('submission.reject')}</button></>}
                {!admin && s.status === 'pending' && <button type="button" className="underline" onClick={() => void withdraw(s.id)}>{t('submission.withdraw')}</button>}
              </div>
            </li>
          ))}
        </ul>
      ) : <EmptyState title={admin ? t('submission.emptyAdmin') : t('submission.emptyUser')} text={admin ? t('submission.emptyAdminText') : t('submission.emptyUserText')} />}
    </>
  );
}
export const MySubmissions = () => { const t = useT(); useSeo(t('submission.seo'), undefined, { noindex: true }); return <Page admin={false} />; };
export const AdminSubmissions = () => { const t = useT(); useSeo(t('submission.seoAdmin'), undefined, { noindex: true }); return <Page admin />; };
