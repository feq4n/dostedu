import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSeo } from '@/hooks/useSeo';
import { Button, ErrorBanner, TextField } from '@/components/ui';
import { friendlyError } from '@/utils/errors';
import { CAPTCHA_REQUIRED_MESSAGE, Turnstile, useCaptcha } from '@/components/Turnstile';
import { useText } from '@/services/siteConfig';
import { AuthLayout } from './AuthLayout';
import { RecoveryCodeStep } from './RecoveryCodeStep';

export default function ForgotPassword() {
  const t = useText();
  useSeo(t('recover.title'), undefined, { noindex: true });
  const { resetPassword } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const cap = useCaptcha();

  const onSubmit = handleSubmit(async (v) => {
    setError('');
    if (cap.missing) { setError(CAPTCHA_REQUIRED_MESSAGE); return; }
    try {
      await resetPassword(v.email, cap.token ?? undefined);
      setSentTo(v.email.trim());
    } catch (e) {
      // Supabase hesabın mövcudluğunu açıqlamır: mövcud olmayan e-poçt da uğurlu cavab qaytarır.
      setError(friendlyError(e));
    } finally {
      cap.reset();
    }
  });

  if (sentTo) {
    return (
      <AuthLayout title={t('recover.codeTitle')} text={t('recover.codeText', { email: sentTo })}>
        <RecoveryCodeStep email={sentTo} onVerified={() => nav('/reset-password', { replace: true })} onBack={() => setSentTo('')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={t('recover.title')} text={t('recover.text')}>
      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        <TextField label={t('auth.email')} type="email" autoComplete="email" error={errors.email?.message} {...register('email', { required: t('auth.emailRequired'), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('auth.emailInvalid') } })} />
        <Turnstile onToken={cap.setToken} resetSignal={cap.resetSignal} />
        {error && <ErrorBanner>{error}</ErrorBanner>}
        <Button type="submit" size="lg" loading={isSubmitting}>{t('recover.send')}</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-brand hover:underline">{t('recover.back')}</Link></p>
    </AuthLayout>
  );
}
