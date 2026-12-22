import { useState } from 'react';
import { ClipboardList, Copy, Pencil, Plus, Download, Trash2 } from 'lucide-react';
import { Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState, ErrorBanner, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { friendlyError } from '@/utils/errors';
import { formatDateTime } from '@/utils/format';
import { isClosed, shareLink } from '@/lib/forms';
import { formsApi, type FormRecord } from '@/services/forms';
import { L, useLang } from '@/lib/lang';

const statusBadge = (f: FormRecord) => {
  if (f.status === 'draft') return <Badge>{L('Qaralama', 'Жоба', 'Draft')}</Badge>;
  if (isClosed(f)) return <Badge tone="danger">{L('Bağlanıb', 'Жабық', 'Closed')}</Badge>;
  return <Badge tone="success">{L('Dərc olunub', 'Жарияланған', 'Published')}</Badge>;
};

export function AdminForms() {
  useLang();
  useSeo(L('Formlar (admin)', 'Формалар (admin)', 'Forms (admin)'), undefined, { noindex: true });
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => formsApi.listAdmin(), []);
  const [del, setDel] = useState<FormRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [err, setErr] = useState('');

  const copy = async (slug: string) => {
    try { await navigator.clipboard.writeText(shareLink(slug)); toast.success(L('Paylaşım linki kopyalandı', 'Бөлісу сілтемесі көшірілді', 'Share link copied')); }
    catch { toast.error(L('Link kopyalanmadı. Əl ilə seçib kopyalayın: ', 'Сілтеме көшірілмеді. Қолмен таңдап көшіріңіз: ', 'Could not copy the link. Select and copy it manually: ') + shareLink(slug)); }
  };
  const confirmDelete = async () => {
    if (!del) return;
    setDeleting(true); setErr('');
    try { await formsApi.remove(del.id); toast.success(L('Form silindi', 'Форма жойылды', 'Form deleted')); setDel(null); reload(); }
    catch (e) { setErr(friendlyError(e)); setDel(null); }
    finally { setDeleting(false); }
  };

  const forms = data ?? [];
  return (
    <>
      <PageHeader title={L('Formlar', 'Формалар', 'Forms')} text={L('Sorğu və qeydiyyat formları. Sualları özünüz qurur, cavabları isə burada görüb CSV kimi yükləyirsiniz.', 'Сауалнама және тіркелу формалары. Сұрақтарды өзіңіз құрастырып, жауаптарды осы жерден көріп, CSV ретінде жүктей аласыз.', 'Surveys and registration forms. Create your own questions, review responses here, and download them as CSV.')}
        actions={<ButtonLink to="/admin/forms/new"><Plus className="size-4" aria-hidden />{L('Yeni form', 'Жаңа форма', 'New form')}</ButtonLink>} />
      {err && <div className="mb-4"><ErrorBanner>{err}</ErrorBanner></div>}
      {loading ? <ListSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : forms.length === 0 ? (
        <EmptyState icon={<ClipboardList className="size-7" aria-hidden />} title={L('Hələ form yoxdur', 'Әзірге форма жоқ', 'No forms yet')} text={L('“Yeni form” düyməsi ilə ilk formu yaradın.', '«Жаңа форма» батырмасы арқылы алғашқы форманы жасаңыз.', 'Create your first form with the “New form” button.')}
          action={<ButtonLink to="/admin/forms/new"><Plus className="size-4" aria-hidden />{L('Yeni form', 'Жаңа форма', 'New form')}</ButtonLink>} />
      ) : (
        <div className="grid gap-4">
          {forms.map((f) => (
            <Card key={f.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-lg font-bold">{f.title || L('Adsız form', 'Атаусыз форма', 'Untitled form')}</h2>
                  <p className="mt-1 text-sm text-muted">
                    {L('Cavab sayı:', 'Жауап саны:', 'Responses:')} <span className="font-semibold text-ink">{f.responseCount ?? 0}</span>
                    {f.closesAt && <> · {L('Son tarix:', 'Соңғы мерзім:', 'Closes:')} <span className="font-semibold text-ink">{formatDateTime(f.closesAt)}</span></>}
                  </p>
                </div>
                {statusBadge(f)}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <ButtonLink to={`/admin/forms/${f.id}`} variant="secondary" size="sm"><Pencil className="size-4" aria-hidden />{L('Redaktə et', 'Өңдеу', 'Edit')}</ButtonLink>
                <ButtonLink to={`/admin/forms/${f.id}/responses`} variant="secondary" size="sm"><Download className="size-4" aria-hidden />{L('Cavablar və ixrac', 'Жауаптар және экспорт', 'Responses & export')}</ButtonLink>
                {f.status === 'published' && <Button variant="ghost" size="sm" onClick={() => copy(f.slug)}><Copy className="size-4" aria-hidden />{L('Linki kopyala', 'Сілтемені көшіру', 'Copy link')}</Button>}
                <Button variant="ghost" size="sm" onClick={() => setDel(f)}><Trash2 className="size-4" aria-hidden />{L('Sil', 'Жою', 'Delete')}</Button>
              </div>
              {f.status !== 'published' && <p className="mt-3 text-xs text-muted">{L('Link yalnız form “Dərc olunub” statusunda olduqda tələbələr üçün işləyir.', 'Сілтеме форма “Жарияланған” күйінде болғанда ғана студенттерге қолжетімді.', 'The link is available to students only when the form is published.')}</p>}
            </Card>
          ))}
        </div>
      )}
      <ConfirmDialog open={Boolean(del)} onClose={() => setDel(null)} onConfirm={confirmDelete} loading={deleting}
        title={L('Formu sil', 'Форманы жою', 'Delete form')} text={L(`“${del?.title ?? ''}” formu və bütün cavabları həmişəlik silinəcək. Bu əməliyyat geri qaytarılmır.`, `“${del?.title ?? ''}” формасы мен барлық жауаптары біржола жойылады. Бұл әрекетті қайтару мүмкін емес.`, `The form “${del?.title ?? ''}” and all its responses will be permanently deleted. This action cannot be undone.`)} />
    </>
  );
}
