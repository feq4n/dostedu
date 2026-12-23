import { L, useLang } from '@/lib/lang';
import { ArrowLeft, Download } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { ResponsiveTable, type Column } from '@/components/admin/ResponsiveTable';
import { Button, ButtonLink, Card, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { answerText, respondentLabel, responsesToCsv, summarize, type FormField, type ResponseRow } from '@/lib/forms';
import { saveBlob } from '@/utils/download';
import { formatDateTime } from '@/utils/format';
import { formsApi } from '@/services/forms';

function downloadCsv(name: string, csv: string) {
  void saveBlob(name, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
}

const responseColumns = (fields: FormField[]): Column<ResponseRow>[] => [
  { key: 'date', header: L('Tarix', 'Күні', 'Date'), className: 'whitespace-nowrap', cell: (r) => formatDateTime(r.submittedAt) },
  {
    key: 'who', header: L('Cavab verən', 'Жауап беруші', 'Respondent'), className: 'max-w-[14rem] break-words',
    cell: (r) => (r.respondentName || r.respondentEmail ? (
      <>
        <span className="block font-semibold">{r.respondentName ?? '—'}</span>
        {r.respondentEmail && <span className="block break-all text-xs text-muted md:min-w-44">{r.respondentEmail}</span>}
        <span className="mt-0.5 block text-xs text-muted">{respondentLabel(r.respondentKind ?? 'anonymous')}</span>
      </>
    ) : <span className="text-muted">{respondentLabel('anonymous')}</span>),
  },
  ...fields.map((f): Column<ResponseRow> => ({ key: f.id, header: f.label, className: 'max-w-xs whitespace-pre-line break-words', cell: (r) => answerText(r.answers[f.id]) || '—' })),
];

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

/** /admin/forms/:id/responses — cavab cədvəli, xülasə və CSV ixracı. Girişli istifadəçilərin cavabında ad və e-poçt göstərilir, qonaq və köhnə cavablar anonimdir. */
export function AdminFormResponses() {
  useLang();
  useSeo(L('Form cavabları (admin)', 'Форма жауаптары (admin)', 'Form responses (admin)'), undefined, { noindex: true });
  const { id = '' } = useParams();
  const { data, loading, error, reload } = useAsync(async () => {
    const form = await formsApi.getById(id);
    if (!form) return null;
    return { form, rows: await formsApi.responses(form.id) };
  }, [id]);

  const back = <ButtonLink to="/admin/forms" variant="secondary"><ArrowLeft className="size-4" aria-hidden />{L("Formlara qayıt", "Формаларға оралу", "Back to forms")}</ButtonLink>;
  if (loading) return <ListSkeleton />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <EmptyState title={L("Form tapılmadı", "Форма табылмады", "Form not found")} text={L("Bu form silinib və ya mövcud deyil.", "Бұл форма жойылған немесе жоқ.", "This form has been deleted or does not exist.")} action={back} />;

  const { form, rows } = data;
  const fields: FormField[] = form.fields;
  const summary = summarize(fields, rows);

  return (
    <>
      <PageHeader title={form.title} text={L(`Cavab sayı: ${rows.length}. Giriş etmiş istifadəçilərin cavabında ad və e-poçt göstərilir. Giriş etməyən (qonaq) və köhnə cavablar anonimdir.`, `Жауап саны: ${rows.length}. Жүйеге кірген пайдаланушылардың жауаптарында аты мен поштасы көрсетіледі. Қонақтар мен ескі жауаптар анонимді.`, `Responses: ${rows.length}. Signed-in users’ names and emails are shown. Guest and older responses remain anonymous.`)}
        actions={<div className="flex flex-wrap gap-2">
          {back}
          <Button onClick={() => downloadCsv(`${form.slug}-cavablar.csv`, responsesToCsv(fields, rows))} disabled={rows.length === 0}><Download className="size-4" aria-hidden />{L("CSV yüklə", "CSV жүктеу", "Download CSV")}</Button>
        </div>} />

      {rows.length === 0 ? (
        <EmptyState title={L("Hələ cavab yoxdur", "Әзірге жауап жоқ", "No responses yet")} text={L("Tələbələr formu doldurduqca cavablar burada görünəcək.", "Студенттер форманы толтырған сайын жауаптар осында көрсетіледі.", "Responses will appear here as students complete the form.")} />
      ) : (
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-2">
            {summary.map((s, i) => (
              <Card key={s.field.id} className="p-5">
                <h2 className="break-words font-bold">{i + 1}. {s.field.label}</h2>
                <p className="mt-1 text-xs text-muted">{s.total} {L("cavab", "жауап", "responses")}</p>
                {s.kind === 'choice' && (
                  <ul className="mt-3 grid gap-2">
                    {s.counts.map((c) => (
                      <li key={c.label} className="text-sm">
                        <div className="flex justify-between gap-3"><span className="break-words">{c.label}</span><span className="shrink-0 font-semibold">{c.count} · {pct(c.count, s.total)}%</span></div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-brand" style={{ width: `${pct(c.count, s.total)}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                )}
                {s.kind === 'scale' && (
                  <div className="mt-3">
                    <p className="text-2xl font-extrabold">{s.average.toString().replace('.', ',')}<span className="text-sm font-semibold text-muted"> / {L("5 üzərindən orta", "5-тен орташа", "average out of 5")}</span></p>
                    <p className="mt-1 text-xs text-muted">{s.counts.map((c) => `${c.label}: ${c.count}`).join(' · ')}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>

          <ResponsiveTable<ResponseRow> caption={L("Cavablar", "Жауаптар", "Responses")} rows={rows} rowKey={(r) => r.id} columns={responseColumns(fields)} />
        </div>
      )}
    </>
  );
}
