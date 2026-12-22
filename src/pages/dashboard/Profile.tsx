import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSeo } from '@/hooks/useSeo';
import { useToast } from '@/components/Toast';
import { Badge, Button, Card, ErrorBanner, PageHeader, TextField } from '@/components/ui';
import { CollegeFields, hasCollegeErrors, validateCollege, type CollegeErrors, type CollegeValue } from '@/components/CollegeFields';
import { CAPTCHA_REQUIRED_MESSAGE, Turnstile, useCaptcha } from '@/components/Turnstile';
import { friendlyError } from '@/utils/errors';
import { roleLabels } from '@/utils/labels';
import { useT } from '@/lib/ui18n';

interface Form { firstName: string; lastName: string }

export default function Profile() {
  const t = useT();
  useSeo(t('profile.title'), undefined, { noindex: true });
  const { profile, user, updateProfile, resetPassword, role } = useAuth();
  const toast = useToast();
  const [err, setErr] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const cap = useCaptcha();
  const saved: CollegeValue = { college: profile?.college ?? '', role: profile?.role ?? 'student', interests: profile?.interests ?? '' };
  const [college, setCollege] = useState<CollegeValue>(saved);
  const [collegeErrors, setCollegeErrors] = useState<CollegeErrors>({});
  const locked = Boolean(profile?.identityLocked);
  const collegeDirty = college.college !== saved.college || college.interests !== saved.interests;
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<Form>({
    defaultValues: { firstName: profile?.firstName ?? '', lastName: profile?.lastName ?? '' },
  });

  const run = handleSubmit(async (v) => {
    setErr('');
    if (hasCollegeErrors(validateCollege({ ...college, role: 'student' }))) return;
    try { await updateProfile({ ...v, college: college.college, interests: college.interests }); toast.success(t('profile.updated')); }
    catch (e) { setErr(friendlyError(e)); }
  });

  const onSubmit = (e: React.FormEvent) => {
    setCollegeErrors(validateCollege({ ...college, role: 'student' }));
    return run(e);
  };

  const sendReset = async () => {
    if (!user?.email) return;
    // Supabase-də CAPTCHA aktivdirsə, şifrə bərpası tokensiz rədd edilir.
    if (cap.missing) { toast.error(CAPTCHA_REQUIRED_MESSAGE); return; }
    setPwBusy(true);
    try { await resetPassword(user.email, cap.token ?? undefined); toast.success(t('profile.passwordResetSent')); }
    catch (e) { toast.error(friendlyError(e)); } finally { setPwBusy(false); cap.reset(); }
  };

  return (
    <>
      <PageHeader title={t('profile.title')} text={t('profile.intro')} />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-6">
          <form onSubmit={onSubmit} noValidate className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label={t('profile.firstName')} readOnly={locked} error={errors.firstName?.message} {...register('firstName', { required: t('profile.firstNameRequired'), maxLength: { value: 60, message: t('profile.max60') } })} />
              <TextField label={t('profile.lastName')} readOnly={locked} error={errors.lastName?.message} {...register('lastName', { required: t('profile.lastNameRequired'), maxLength: { value: 60, message: t('profile.max60') } })} />
            </div>
            {locked && <p role="note" className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm text-muted">{t('profile.locked')}</p>}
            {!locked && !saved.college && <p role="note" className="rounded-xl border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-accent-ink dark:text-accent">{t('profile.noCollege')}</p>}
            <CollegeFields hideRole value={college} errors={collegeErrors} onChange={(v) => { setCollege(v); setCollegeErrors({}); }} />
            {err && <ErrorBanner>{err}</ErrorBanner>}
            {!locked && <div><Button type="submit" loading={isSubmitting} disabled={!isDirty && !collegeDirty}>{t('profile.save')}</Button></div>}
          </form>
        </Card>
        <div className="grid h-fit gap-6">
          <Card className="p-6">
            <h2 className="font-bold">{t('profile.account')}</h2>
            <dl className="mt-3 grid gap-2 text-sm">
              <div><dt className="text-muted">{t('profile.email')}</dt><dd className="break-all font-semibold">{user?.email}</dd></div>
              <div><dt className="text-muted">{t('profile.role')}</dt><dd><Badge tone="brand">{roleLabels[role]}</Badge></dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted">{t('profile.roleAdmin')}</p>
          </Card>
          <Card className="p-6">
            <h2 className="font-bold">{t('profile.password')}</h2>
            <p className="mt-1 text-sm text-muted">{t('profile.passwordText')}</p>
            <Turnstile onToken={cap.setToken} resetSignal={cap.resetSignal} className="mt-4" />
            <Button className="mt-4" variant="secondary" onClick={sendReset} loading={pwBusy}><KeyRound className="size-4" aria-hidden />{t('profile.changePassword')}</Button>
          </Card>
        </div>
      </div>
    </>
  );
}
