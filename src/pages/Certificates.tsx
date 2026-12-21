import { useState, type FormEvent } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { printCertificate } from '@/lib/certificatePrint';
import { supabase } from '@/lib/supabase';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui';

interface Cert { id?: string; code?: string; user_id?: string; recipient_name: string; title: string; issued_at: string }
const box = 'rounded-2xl border border-current/10 p-4';
const field = 'rounded-lg border border-current/20 bg-transparent px-3 py-2';
const day = (v: string) => new Date(v).toLocaleDateString('az-AZ');

async function load(all: boolean): Promise<Cert[]> {
  if (!supabase) return [];
  let query = supabase.from('certificates').select('*').order('issued_at', { ascending: false });
  if (!all) {
    const { data } = await supabase.auth.getUser();
    query = query.eq('user_id', data.user?.id ?? '');
  }
  const { data, error } = await query;
  if (error) throw new Error('Sertifikatları yükləmək alınmadı');
  return data as Cert[];
}

function List({ admin }: { admin: boolean }) {
  const { data, loading, error, reload } = useAsync(() => load(admin), [admin]);
  const [message, setMessage] = useState('');
  const issue = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    if (!supabase) return;
    const res = await supabase.rpc('issue_certificate', { p_email: String(values.get('email')), p_title: String(values.get('title')) });
    setMessage(res.error ? 'Verilmədi: e-poçtu və başlığı (ən azı 3 simvol) yoxlayın' : 'Sertifikat verildi');
    if (!res.error) { form.reset(); reload(); }
  };
  const revoke = async (id: string) => {
    if (!supabase || !window.confirm('Sertifikat ləğv edilsin?')) return;
    const res = await supabase.from('certificates').delete().eq('id', id);
    setMessage(res.error ? 'Ləğv etmək alınmadı' : '');
    reload();
  };
  return (
    <>
      <PageHeader title="Sertifikatlar" text={admin ? 'Sertifikat verin və ya ləğv edin.' : 'Sizə verilən sertifikatlar.'} />
      {admin && (
        <form onSubmit={issue} className="mb-4 flex flex-wrap gap-2">
          <input name="email" type="email" required placeholder="İştirakçının e-poçtu" aria-label="E-poçt" className={field} />
          <input name="title" required minLength={3} maxLength={150} placeholder="Sertifikatın adı" aria-label="Sertifikatın adı" className={field} />
          <button className={field}>Ver</button>
        </form>
      )}
      {message && <p role="status" className="mb-3">{message}</p>}
      {loading ? <Skeleton className="h-32" /> : error ? <ErrorState message={error} onRetry={reload} /> : data?.length ? (
        <ul className="grid gap-3">
          {data.map((c) => (
            <li key={c.id} className={box}>
              <p className="break-words font-semibold">{c.title}</p>
              <p className="text-sm">{c.recipient_name} · {day(c.issued_at)}</p>
              <p className="break-all text-sm opacity-70">Yoxlama kodu: {c.code}</p>
              {!admin && <button type="button" className="mt-2 underline" onClick={() => { if (!printCertificate(c)) setMessage('Brauzer yeni pəncərəni blokladı, icazə verin'); }}>PDF yüklə / çap et</button>}
              {admin && <button type="button" className="mt-2 underline" onClick={() => void revoke(c.id!)}>Ləğv et</button>}
            </li>
          ))}
        </ul>
      ) : <EmptyState title="Hələ sertifikat yoxdur" text="Verilən sertifikatlar burada görünəcək." />}
    </>
  );
}
export const MyCertificates = () => { useSeo('Sertifikatlar', undefined, { noindex: true }); return <List admin={false} />; };
export const AdminCertificates = () => { useSeo('Sertifikatlar (admin)', undefined, { noindex: true }); return <List admin />; };

export function VerifyCertificate() {
  useSeo('Sertifikatı yoxla', 'DostEdu sertifikatının həqiqiliyini kodla yoxlayın.');
  const [result, setResult] = useState<Cert | string>('');
  const check = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Kopyalanmış koddakı boşluq yoxlamanı pozmasın
    const code = String(new FormData(e.currentTarget).get('code') ?? '').trim();
    if (!supabase) return setResult('Xidmət aktiv deyil');
    try {
      const { data, error } = await supabase.rpc('verify_certificate', { p_code: code });
      setResult(error ? 'Yoxlamaq alınmadı' : (data as Cert[] | null)?.[0] ?? 'Bu kodla sertifikat tapılmadı');
    } catch {
      setResult('Yoxlamaq alınmadı');
    }
  };
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <PageHeader title="Sertifikatı yoxla" text="Sertifikatın üzərindəki kodu daxil edin." />
      <form onSubmit={check} className="flex gap-2">
        <input name="code" required aria-label="Yoxlama kodu" className={`${field} min-w-0 flex-1`} />
        <button className={field}>Yoxla</button>
      </form>
      <div role="status" className="mt-4">
        {typeof result === 'string' ? result : <div className={box}><p className="font-semibold">{result.title}</p><p>{result.recipient_name} · {day(result.issued_at)}</p></div>}
      </div>
    </div>
  );
}
