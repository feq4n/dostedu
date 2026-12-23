import { ClipboardList } from 'lucide-react';
import { Badge, ButtonLink, Card, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useText } from '@/services/siteConfig';
import { useSeo } from '@/hooks/useSeo';
import { formatDateTime } from '@/utils/format';
import { isClosed } from '@/lib/forms';
import { formsApi } from '@/services/forms';
import { useLang } from '@/lib/lang';
import { pick } from '@/lib/formI18n';

export default function StudentForms() {
  const t = useText();
  const lang = useLang();
  useSeo(t('forms.title'), undefined, { noindex: true });
  const { data, loading, error, reload } = useAsync(async () => {
    const [open, mine] = await Promise.all([formsApi.listForStudent(), formsApi.myResponses()]);
    return { open, mine };
  }, []);
  // Doldurulmamış və vaxtı bitməmiş formlar.
  const todo = (data?.open.forms ?? []).filter((f) => !data?.open.submitted.has(f.id) && !isClosed(f));
  const mine = data?.mine ?? [];
  return (
    <>
      <PageHeader title={t('forms.title')} text={t('forms.text')} />
      {loading ? <ListSkeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="grid gap-10">
          <section aria-labelledby="todo-h">
            <h2 id="todo-h" className="mb-3 text-xl font-bold">{t('forms.open')}</h2>
            {todo.length === 0 ? (
              <EmptyState icon={<ClipboardList className="size-7" aria-hidden />} title={t('forms.none')} text={t('forms.noneText')} />
            ) : (
              <div className="grid gap-3">
                {todo.map((f) => (
                  <Card key={f.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-bold">{pick(f.i18n, lang, 'title', f.title) || t('forms.untitled')}</h3>
                      {f.closesAt && <p className="mt-1 text-sm text-muted">{t('forms.deadline')} {formatDateTime(f.closesAt)}</p>}
                    </div>
                    <ButtonLink to={`/f/${encodeURIComponent(f.slug)}`}>{t('forms.fill')}</ButtonLink>
                  </Card>
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="mine-h">
            <h2 id="mine-h" className="mb-3 text-xl font-bold">{t('forms.mine')}</h2>
            {mine.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-muted">{t('forms.noMine')}</p>
            ) : (
              <div className="grid gap-3">
                {mine.map((r) => (
                  <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-bold">{pick(r.i18n, lang, 'title', r.title) || t('forms.untitled')}</h3>
                      <p className="mt-1 text-sm text-muted">{t('forms.sentAt')} {formatDateTime(r.submittedAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone="success">{t('forms.sent')}</Badge>
                      <ButtonLink to={`/dashboard/forms/${r.formId}`} variant="secondary" size="sm">{t('forms.view')}</ButtonLink>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
