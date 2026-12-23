import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, Eye } from 'lucide-react';
import { ButtonLink, Card, EmptyState, ErrorState } from '@/components/ui';
import { FormRenderer } from '@/components/forms/FormRenderer';
import { PageLoader } from '@/components/PageLoader';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { useSeo } from '@/hooks/useSeo';
import { formatDateTime } from '@/utils/format';
import { isClosed, type AnswerValue } from '@/lib/forms';
import { formsApi } from '@/services/forms';
import { useT } from '@/lib/ui18n';
import { useLang } from '@/lib/lang';
import { pick } from '@/lib/formI18n';

/**
 * /f/:slug — paylaşım linki. Giriş tələb ETMİR: giriş etməyən istifadəçi (qonaq) formu birbaşa doldurur (backend anonim cavabı dəstəkləyir).
 * Giriş edibsə cavab ad/e-poçtla (profildən, serverdə) qeydə alınır və tələbə onu sonra yalnız oxuya bilər (redaktə/silmə/yenidən göndərmə yoxdur).
 * Form və auditoriya yoxlaması serverdədir (RLS + submit_form): qonaq yalnız auditoriyası «hamı» olan formu görür.
 * Admin formu önizləmə rejimində görür (cavab göndərilmir).
 */
export default function FormEntry() {
  const u = useT();
  const lang = useLang();
  useSeo(u('formEntry.seo'), undefined, { noindex: true });
  const { slug = '' } = useParams();
  const { user, role, loading: authLoading } = useAuth();
  const isAdmin = role === 'admin';
  const [done, setDone] = useState(false);

  const { data, loading, error, reload } = useAsync(async () => {
    if (authLoading) return { form: null, submitted: false };
    const form = await formsApi.getBySlug(slug);
    if (!form) return { form: null, submitted: false };
    const submitted = isAdmin || !user ? false : await formsApi.hasSubmitted(form.id);
    return { form, submitted };
  }, [slug, user?.uid, authLoading, isAdmin]);

  if (loading || authLoading) return <PageLoader />;
  const back = user
    ? <ButtonLink to="/dashboard/forms" variant="secondary">{u('formEntry.forms')}</ButtonLink>
    : <ButtonLink to="/" variant="secondary">{u('notFound.home')}</ButtonLink>;
  const wrap = (node: React.ReactNode) => <div className="mx-auto max-w-2xl px-4 py-12">{node}</div>;

  if (error) return wrap(<ErrorState message={error} onRetry={reload} />);
  const form = data?.form;
  if (!form) {
    return wrap(<EmptyState icon={<ClipboardList className="size-7" aria-hidden />} title={u('formEntry.notFound')}
      text={user ? u('formEntry.notFoundUser') : u('formEntry.notFoundGuest')}
      action={user ? back : <ButtonLink to="/login" state={{ from: `/f/${slug}` }}>{u('formEntry.login')}</ButtonLink>} />);
  }
  if (done || data?.submitted) {
    // Girişli istifadəçi öz cavabına yalnız oxumaq üçün baxa bilər; qonağın baxacağı hesab yoxdur.
    const action = user ? <ButtonLink to={`/dashboard/forms/${form.id}`}>{u('formEntry.viewAnswers')}</ButtonLink> : back;
    return wrap(<EmptyState icon={<CheckCircle2 className="size-7" aria-hidden />} title={done ? u('formEntry.sent') : u('formEntry.already')}
      text={done ? u('formEntry.thanks') : u('formEntry.onceOnly')} action={action} />);
  }
  if (!isAdmin && isClosed(form)) {
    return wrap(<EmptyState icon={<Clock className="size-7" aria-hidden />} title={u('formEntry.closed')} text={u('formEntry.closedText')} action={back} />);
  }

  const submit = async (answers: Record<string, AnswerValue>) => {
    await formsApi.submit(form.id, answers);
    setDone(true);
  };

  return wrap(
    <Card className="p-6 sm:p-8">
      {isAdmin && (
        <div role="note" className="mb-6 flex items-center gap-2 rounded-xl bg-surface-2 p-3 text-sm font-semibold text-muted"><Eye className="size-4 shrink-0" aria-hidden />{u('formEntry.preview')}</div>
      )}
      <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{pick(form.i18n, lang, 'title', form.title)}</h1>
      {form.description && <p className="mt-3 whitespace-pre-line text-muted">{pick(form.i18n, lang, 'description', form.description)}</p>}
      {form.closesAt && <p className="mt-3 text-sm text-muted">{u('proj.deadline', { d: formatDateTime(form.closesAt) })}</p>}
      <div className="mt-8"><FormRenderer fields={form.fields} onSubmit={submit} preview={isAdmin} /></div>
    </Card>,
  );
}
