import { useState, type FormEvent } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { localeOf, useT } from '@/lib/ui18n';
import { printCertificate } from '@/lib/certificatePrint';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Cert { id?: string; code?: string; user_id?: string; recipient_name: string; title: string; issued_at: string }
const box = 'rounded-2xl border border-current/10 p-4';
const field = 'rounded-lg border border-current/20 bg-transparent px-3 py-2';
const day = (v: string) => new Date(v).toLocaleDateString(localeOf());

async function load(all: boolean): Promise<Cert[]> {
  if (!supabase) return [];
  let query = supabase.from('certificates').select('*').order('issued_at', { ascending: false });
  if (!all) {
    const { data } = await supabase.auth.getUser();
    query = query.eq('user_id', data.user?.id ?? '');
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Cert[];
}

function List({ admin }: { admin: boolean }) {
  const t = useT();
  const { data, loading, error, reload } = useAsync(() => load(admin), [admin]);
  const [message, setMessage] = useState('');
  const issue = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    if (!supabase) return;
    const res = await supabase.rpc('issue_certificate', { p_email: String(values.get('email')), p_title: String(values.get('title')) });
    setMessage(res.error ? t('cert.issueError') : t('cert.issued'));
    if (!res.error) { form.reset(); reload(); }
  };
  const revoke = async (id: string) => {
    if (!supabase || !window.confirm(t('cert.revokeConfirm'))) return;
    const res = await supabase.from('certificates').delete().eq('id', id);
    setMessage(res.error ? t('cert.revokeError') : '');
    reload();
  };
  return (
    <>
      <PageHeader title={t('cert.title')} text={admin ? t('cert.adminText') : t('cert.userText')} />
      {admin && (
        <form onSubmit={issue} className="mb-4 flex flex-wrap gap-2">
          <input name="email" type="email" required placeholder={t('cert.emailPlaceholder')} aria-label={t('cert.emailPlaceholder')} className={field} />
          <input name="title" required minLength={3} maxLength={150} placeholder={t('cert.namePlaceholder')} aria-label={t('cert.namePlaceholder')} className={field} />
          <button className={field}>{t('cert.issue')}</button>
        </form>
      )}
      {message && <p role="status" className="mb-3">{message}</p>}
      {loading ? <Skeleton className="h-32" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <ul className="grid gap-3">
          {data.map((c) => (
            <li key={c.id} className={box}>
              <p className="break-words font-semibold">{c.title}</p>
              <p className="text-sm">{c.recipient_name} · {day(c.issued_at)}</p>
              <p className="break-all text-sm opacity-70">{t('cert.code', { code: c.code ?? '' })}</p>
              {!admin && <button type="button" className="mt-2 underline" onClick={() => { if (!printCertificate(c)) setMessage(t('cert.popupBlocked')); }}>{t('cert.download')}</button>}
              {admin && <button type="button" className="mt-2 underline" onClick={() => void revoke(c.id!)}>{t('cert.revoke')}</button>}
            </li>
          ))}
        </ul>
      ) : <EmptyState title={t('cert.empty')} text={t('cert.emptyText')} />}
    </>
  );
}
export const MyCertificates = () => { const t = useT(); useSeo(t('cert.title'), undefined, { noindex: true }); return <List admin={false} />; };
export const AdminCertificates = () => { const t = useT(); useSeo(`${t('cert.title')} (admin)`, undefined, { noindex: true }); return <List admin />; };

export function VerifyCertificate() {
  const t = useT();
  useSeo(t('cert.seoVerify'), t('cert.seoVerifyText'));
  const [result, setResult] = useState<Cert | string>('');
  const check = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Kopyalanmış koddakı boşluq yoxlamanı pozmasın
    const code = String(new FormData(e.currentTarget).get('code') ?? '').trim();
    if (!supabase) return setResult(t('cert.serviceOff'));
    try {
      const { data, error } = await supabase.rpc('verify_certificate', { p_code: code });
      setResult(error ? t('cert.verifyError') : (data as Cert[] | null)?.[0] ?? t('cert.notFound'));
    } catch {
      setResult(t('cert.verifyError'));
    }
  };
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <PageHeader title={t('cert.verifyTitle')} text={t('cert.verifyText')} />
      <form onSubmit={check} className="flex gap-2">
        <input name="code" required aria-label={t('cert.codeLabel')} className={`${field} min-w-0 flex-1`} />
        <button className={field}>{t('cert.verify')}</button>
      </form>
      <div role="status" className="mt-4">
        {typeof result === 'string' ? result : <div className={box}><p className="font-semibold">{result.title}</p><p>{result.recipient_name} · {day(result.issued_at)}</p></div>}
      </div>
    </div>
  );
}
