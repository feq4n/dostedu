import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSeo } from '@/hooks/useSeo';
import { Button, ErrorBanner, TextField } from '@/components/ui';
import { CollegeFields, emptyCollege, hasCollegeErrors, validateCollege, type CollegeErrors, type CollegeValue } from '@/components/CollegeFields';
import { isEmailDomainAllowed } from '@/lib/emailDomain';
import { friendlyError } from '@/utils/errors';
import { CAPTCHA_REQUIRED_MESSAGE, Turnstile, useCaptcha } from '@/components/Turnstile';
import { useAuthRules, useFeatures, useText } from '@/services/siteConfig';
import { AuthLayout } from './AuthLayout';
import { VerifyCodeStep } from './VerifyCodeStep';

interface Form { firstName: string; lastName: string; email: string; password: string; confirm: string }

export default function Register() {
  const t = useText();
  useSeo(t('auth.register.title'), undefined, { noindex: true });
  const { register: signUp } = useAuth();
  const nav = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<Form>();
  const [college, setCollege] = useState<CollegeValue>(emptyCollege);
  const [collegeErrors, setCollegeErrors] = useState<CollegeErrors>({});
  const [err, setErr] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const cap = useCaptcha();
  const { registration } = useFeatures();
  const rules = useAuthRules();

  const run = handleSubmit(async (v) => {
    setErr('');
    if (hasCollegeErrors(validateCollege(college))) return;
    if (cap.missing) { setErr(CAPTCHA_REQUIRED_MESSAGE); return; }
    try {
      const res = await signUp({ firstName: v.firstName, lastName: v.lastName, email: v.email, password: v.password, college: college.college, role: college.role, interests: college.interests.trim(), captchaToken: cap.token ?? undefined });
      // Supabase-də e-poçt təsdiqi aktivdirsə, sessiya e-poçta gələn 6 rəqəmli kod təsdiqlənəndən sonra açılır.
      if (res?.needsEmailConfirmation) { cap.reset(); setPendingEmail(v.email.trim()); return; }
      nav('/dashboard', { replace: true });
    } catch (e) { setErr(friendlyError(e)); cap.reset(); }
  });

  const onSubmit = (e: React.FormEvent) => {
    setCollegeErrors(validateCollege(college));
    return run(e);
  };

  if (!registration && !pendingEmail) {
    return (
      <AuthLayout title={t('auth.register.title')} text={t('auth.register.closed')}>
        <p className="text-center text-sm text-muted"><Link to="/login" className="font-semibold text-brand hover:underline">{t('auth.login.title')}</Link> · <Link to="/contact" className="font-semibold text-brand hover:underline">{t('page.contact.title')}</Link></p>
      </AuthLayout>
    );
  }

  if (pendingEmail) {
    return (
      <AuthLayout title={t('reg.verifyTitle')} text={t('reg.verifyText', { email: pendingEmail })}>
        <VerifyCodeStep email={pendingEmail} onVerified={() => nav('/dashboard', { replace: true })} onBack={() => setPendingEmail('')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={t('auth.register.title')} text={t('auth.register.text')}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label={t('reg.firstName')} autoComplete="given-name" error={errors.firstName?.message} {...register('firstName', { required: t('reg.firstRequired'), maxLength: { value: 60, message: t('reg.max60') } })} />
          <TextField label={t('reg.lastName')} autoComplete="family-name" error={errors.lastName?.message} {...register('lastName', { required: t('reg.lastRequired'), maxLength: { value: 60, message: t('reg.max60') } })} />
        </div>
        <TextField label={t('auth.email')} type="email" autoComplete="email" error={errors.email?.message} {...register('email', { required: t('auth.emailRequired'), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('auth.emailInvalid') }, validate: (e) => isEmailDomainAllowed(e, rules.allowedDomains) || t('reg.domainOnly', { domains: rules.allowedDomains.join(', ') }) })} />
        <CollegeFields value={college} errors={collegeErrors} onChange={(v) => { setCollege(v); setCollegeErrors({}); }} />
        <TextField label={t('auth.password')} type="password" autoComplete="new-password" hint={t('reg.passwordHint')} error={errors.password?.message}
          {...register('password', { required: t('auth.passwordRequired'), minLength: { value: 8, message: t('reg.passwordMin') }, validate: (p) => (/[A-Za-zƏəİıÖöÜüŞşÇçĞğЀ-ӿӨөҮүҢңҒғҚқҺһІі]/.test(p) && /\d/.test(p)) || t('reg.passwordMix') })} />
        <TextField label={t('reg.confirm')} type="password" autoComplete="new-password" error={errors.confirm?.message}
          {...register('confirm', { required: t('reg.confirmRequired'), validate: (c) => c === watch('password') || t('reg.mismatch') })} />
        <Turnstile onToken={cap.setToken} resetSignal={cap.resetSignal} />
        {err && <ErrorBanner>{err}</ErrorBanner>}
        <Button type="submit" size="lg" loading={isSubmitting}>{t('reg.submit')}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">{t('reg.haveAccount')} <Link to="/login" className="font-semibold text-brand hover:underline">{t('reg.loginLink')}</Link></p>
    </AuthLayout>
  );
}
