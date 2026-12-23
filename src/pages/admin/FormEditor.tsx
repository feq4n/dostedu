import { L, useLang } from '@/lib/lang';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Copy, Eye, Plus, Save, Download, Trash2 } from 'lucide-react';
import { Button, ButtonLink, Card, CheckField, EmptyState, ErrorBanner, ErrorState, ListSkeleton, Modal, PageHeader, SelectField, TextArea, TextField } from '@/components/ui';
import { FormRenderer } from '@/components/forms/FormRenderer';
import { Translations } from '@/components/forms/Translations';
import { useToast } from '@/components/Toast';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import {
  getFieldTypes, getStatusLabels, isChoice, newField, shareLink, validateDefinition,
  type FieldType, type FormField, type FormStatus,
} from '@/lib/forms';
import { friendlyError } from '@/utils/errors';
import { toLocalInput } from '@/utils/format';
import { formsApi, type FormRecord } from '@/services/forms';

/** /admin/forms/new  və  /admin/forms/:id */
export function AdminFormEditor() {
  useLang();
  useSeo(L('Form redaktoru (admin)', 'Форма редакторы (admin)', 'Form editor (admin)'), undefined, { noindex: true });
  const { id } = useParams();
  const { data, loading, error, reload } = useAsync(async () => (id ? formsApi.getById(id) : null), [id]);

  if (loading) return <ListSkeleton />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (id && !data) {
    return <EmptyState title={L("Form tapılmadı", "Форма табылмады", "Form not found")} text={L("Bu form silinib və ya mövcud deyil.", "Бұл форма жойылған немесе жоқ.", "This form has been deleted or does not exist.")} action={<ButtonLink to="/admin/forms" variant="secondary">{L("Formlara qayıt", "Формаларға оралу", "Back to forms")}</ButtonLink>} />;
  }
  return <EditorForm key={data?.id ?? 'new'} initial={data ?? null} />;
}

function EditorForm({ initial }: { initial: FormRecord | null }) {
  const fieldTypes = getFieldTypes();
  const statusLabels = getStatusLabels();
  const navigate = useNavigate();
  const toast = useToast();
  const [saved, setSaved] = useState<FormRecord | null>(initial);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [status, setStatus] = useState<FormStatus>(initial?.status ?? 'draft');
  const [closesAt, setClosesAt] = useState(toLocalInput(initial?.closesAt));
  const [fields, setFields] = useState<FormField[]>(initial?.fields ?? []);
  const [i18n, setI18n] = useState(initial?.i18n ?? {});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [preview, setPreview] = useState(false);

  const patchField = (i: number, p: Partial<FormField>) => setFields((fs) => fs.map((f, j) => (j === i ? { ...f, ...p } : f)));
  const removeField = (i: number) => {
    const label = fields[i]?.label.trim();
    if (label && !window.confirm(L(`“${label}” sualı silinsin?`, `“${label}” сұрағы жойылсын ба?`, `Delete the “${label}” question?`))) return;
    setFields((fs) => fs.filter((_, j) => j !== i));
  };
  const move = (i: number, d: -1 | 1) => setFields((fs) => {
    const j = i + d;
    if (j < 0 || j >= fs.length) return fs;
    const next = fs.slice();
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });
  const addField = (type: FieldType) => setFields((fs) => [...fs, newField(type, fs)]);
  const changeType = (i: number, type: FieldType) => setFields((fs) => fs.map((f, j) => {
    if (j !== i) return f;
    return { ...f, type, options: isChoice(type) ? (f.options?.length ? f.options : ['Variant 1', 'Variant 2']) : f.options };
  }));

  const save = async () => {
    setErr('');
    const problem = validateDefinition({ title, description, status, fields });
    if (problem) { setErr(problem); return; }
    setSaving(true);
    try {
      const input = { title, description, status, closesAt: closesAt || null, fields, i18n };
      if (saved) {
        const rec = await formsApi.update(saved.id, input);
        setSaved({ ...rec, responseCount: saved.responseCount });
        toast.success(L('Dəyişikliklər saxlanıldı', 'Өзгерістер сақталды', 'Changes saved'));
      } else {
        const rec = await formsApi.create(input);
        toast.success(L('Form yaradıldı', 'Форма жасалды', 'Form created'));
        navigate(`/admin/forms/${rec.id}`, { replace: true });
      }
    } catch (e) { setErr(friendlyError(e)); }
    finally { setSaving(false); }
  };

  const copyLink = async () => {
    if (!saved) return;
    try { await navigator.clipboard.writeText(shareLink(saved.slug)); toast.success(L('Paylaşım linki kopyalandı', 'Бөлісу сілтемесі көшірілді', 'Share link copied')); }
    catch { toast.error(L('Link kopyalanmadı: ', 'Сілтеме көшірілмеді: ', 'Could not copy link: ') + shareLink(saved.slug)); }
  };

  const hasResponses = (saved?.responseCount ?? 0) > 0;

  return (
    <>
      <PageHeader title={saved ? L('Formu redaktə et', 'Форманы өңдеу', 'Edit form') : L('Yeni form', 'Жаңа форма', 'New form')} text={L('Başlıq, suallar və auditoriyanı seçin, sonra statusu “Dərc olunub” edin. Tələbələr yalnız dərc olunmuş və özlərinə aid formları görür.', 'Тақырыпты, сұрақтарды және аудиторияны таңдап, күйін “Жарияланды” етіңіз. Студенттер тек жарияланған және өздеріне арналған формаларды көреді.', 'Choose a title, questions and audience, then set the status to “Published”. Students only see published forms intended for them.')} 
        actions={saved && <ButtonLink to={`/admin/forms/${saved.id}/responses`} variant="secondary"><Download className="size-4" aria-hidden />{L("Cavablar", "Жауаптар", "Responses")} ({saved.responseCount ?? 0})</ButtonLink>} />

      {err && <div className="mb-4"><ErrorBanner>{err}</ErrorBanner></div>}
      {hasResponses && <p className="mb-4 rounded-xl bg-accent-soft p-3 text-sm font-semibold text-accent-ink dark:text-accent">{L("Bu formun artıq cavabları var. Sualları silmək və ya mənasını dəyişmək köhnə cavabların düzgün göstərilməsinə mane ola bilər.", "Бұл формаға жауаптар берілген. Сұрақтарды жою немесе өзгерту бұрынғы жауаптардың дұрыс көрсетілуіне әсер етуі мүмкін.", "This form already has responses. Deleting or changing questions may affect how earlier responses are displayed.")}</p>}

      <div className="grid gap-6">
        <Card className="grid gap-4 p-5">
          <h2 className="text-lg font-bold">{L("Əsas məlumat", "Негізгі ақпарат", "Basic information")}</h2>
          <TextField label={L("Başlıq", "Тақырып", "Title")} value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
          <TextArea label={L("Təsvir (istəyə görə)", "Сипаттама (міндетті емес)", "Description (optional)")} rows={3} value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} />
          <Translations value={i18n} sources={{ title, description }} onChange={setI18n} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label={L("Status", "Күйі", "Status")} value={status} onChange={(e) => setStatus(e.target.value as FormStatus)}>
              {(Object.keys(statusLabels) as FormStatus[]).map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
            </SelectField>
            <TextField label={L("Son tarix (istəyə görə)", "Соңғы мерзім (міндетті емес)", "Closing date (optional)")} type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} hint={L("Bu vaxtdan sonra cavab qəbul olunmur.", "Осы уақыттан кейін жауап қабылданбайды.", "Responses will not be accepted after this time.")} />
          </div>
        </Card>

        <Card className="grid gap-4 p-5">
          <h2 className="text-lg font-bold">{L("Suallar", "Сұрақтар", "Questions")}</h2>
          {fields.length === 0 && <p className="text-sm text-muted">{L("Hələ sual yoxdur. Aşağıdakı düymələrlə sual növü seçib əlavə edin.", "Әзірге сұрақ жоқ. Төмендегі түймелер арқылы сұрақ түрін таңдап қосыңыз.", "No questions yet. Choose a question type below to add one.")}</p>}
          {fields.map((f, i) => (
            <div key={f.id} className="grid gap-3 rounded-xl border border-line p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-muted">{L(`Sual ${i + 1}`, `${i + 1}-сұрақ`, `Question ${i + 1}`)}</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" aria-label={L(`Sual ${i + 1} yuxarı`, `${i + 1}-сұрақты жоғары жылжыту`, `Move question ${i + 1} up`)} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" aria-hidden /></Button>
                  <Button variant="ghost" size="sm" aria-label={L(`Sual ${i + 1} aşağı`, `${i + 1}-сұрақты төмен жылжыту`, `Move question ${i + 1} down`)} disabled={i === fields.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" aria-hidden /></Button>
                  <Button variant="ghost" size="sm" aria-label={L(`Sual ${i + 1} sil`, `${i + 1}-сұрақты жою`, `Delete question ${i + 1}`)} onClick={() => removeField(i)}><Trash2 className="size-4" aria-hidden /></Button>
                </div>
              </div>
              <TextField label={L("Sual mətni", "Сұрақ мәтіні", "Question text")} value={f.label} maxLength={200} onChange={(e) => patchField(i, { label: e.target.value })} />
              <div className="grid gap-3 sm:grid-cols-2">
                <SelectField label={L("Növ", "Түрі", "Type")} value={f.type} onChange={(e) => changeType(i, e.target.value as FieldType)}>
                  {fieldTypes.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
                </SelectField>
                <TextField label={L("İzah (istəyə görə)", "Түсіндірме (міндетті емес)", "Help text (optional)")} value={f.help ?? ''} maxLength={500} onChange={(e) => patchField(i, { help: e.target.value })} />
              </div>
              {isChoice(f.type) && <OptionsEditor value={f.options ?? []} onChange={(options) => patchField(i, { options })} />}
              <Translations value={f.i18n} sources={{ label: f.label, help: f.help ?? '', options: isChoice(f.type) ? (f.options ?? []).join('\n') : '' }} onChange={(v) => patchField(i, { i18n: v })} />
              <CheckField label={L("Məcburi sual", "Міндетті сұрақ", "Required question")} checked={f.required} onChange={(e) => patchField(i, { required: e.target.checked })} />
            </div>
          ))}
          <div className="flex flex-wrap gap-2" role="group" aria-label={L("Sual əlavə et", "Сұрақ қосу", "Add question")}>
            {fieldTypes.map((t) => (
              <Button key={t.type} variant="secondary" size="sm" onClick={() => addField(t.type)}><Plus className="size-4" aria-hidden />{t.label}</Button>
            ))}
          </div>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button size="lg" onClick={save} loading={saving}><Save className="size-4" aria-hidden />{L("Saxla", "Сақтау", "Save")}</Button>
          <Button size="lg" variant="secondary" onClick={() => setPreview(true)} disabled={fields.length === 0}><Eye className="size-4" aria-hidden />{L("Önizləmə", "Алдын ала қарау", "Preview")}</Button>
          {saved && saved.status === 'published' && <Button size="lg" variant="ghost" onClick={copyLink}><Copy className="size-4" aria-hidden />{L("Linki kopyala", "Сілтемені көшіру", "Copy link")}</Button>}
          <ButtonLink to="/admin/forms" size="lg" variant="ghost">{L("Formlara qayıt", "Формаларға оралу", "Back to forms")}</ButtonLink>
        </div>
      </div>

      <Modal open={preview} onClose={() => setPreview(false)} title={title.trim() || L("Önizləmə", "Алдын ала қарау", "Preview")} wide>
        {description.trim() && <p className="mb-4 whitespace-pre-line text-muted">{description.trim()}</p>}
        <FormRenderer fields={fields.map((f) => ({ ...f, label: f.label || L('(boş sual)', '(бос сұрақ)', '(empty question)') }))} preview />
      </Modal>
    </>
  );
}

/** Hər sətirdə bir variant. Yazarkən boş sətirlər itmir deyə xam mətn ayrıca saxlanılır. */
function OptionsEditor({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [raw, setRaw] = useState(value.join('\n'));
  return (
    <TextArea label={L("Variantlar (hər sətirdə bir variant)", "Нұсқалар (әр жолда бір нұсқа)", "Options (one per line)")} rows={4} value={raw}
      onChange={(e) => { setRaw(e.target.value); onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)); }} />
  );
}
