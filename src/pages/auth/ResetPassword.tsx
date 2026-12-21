import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSeo } from '@/hooks/useSeo';
import { Button, ButtonLink, ErrorBanner, SuccessBanner, TextField } from '@/components/ui';
import { PageLoader } from '@/components/PageLoader';
import { useText } from '@/services/siteConfig';
import { friendlyError } from '@/utils/errors';
import { AuthLayout } from './AuthLayout';

/** Şifrə bərpası kodu təsdiqləndəndən sonra buraya keçilir; Supabase müvəqqəti sessiya yaradır (köhnə e-poçt keçidi də işləyir). */
export default function ResetPassword() {
  const t = useText();
  useSeo(t('reset.title'), undefined, { noindex: true });
  const { user, loading, updatePassword } = useAuth();
  const nav = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<{ password: string; confirm: string }>();
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const onSubmit = handleSubmit(async (v) => {
    setErr('');
    try {
      await updatePassword(v.password);
      setDone(true);
      setTimeout(() => nav('/dashboard', { replace: true }), 1500);
    } catch (e) { setErr(friendlyError(e)); }
  });

  if (loading) return <PageLoader />;

  return (
    <AuthLayout title={t('reset.title')} text={user ? t('reset.text') : undefined}>
      {!user ? (
        <div className="grid gap-4">
          <ErrorBanner>{t('reset.invalid')}</ErrorBanner>
          <ButtonLink to="/forgot-password" size="lg">{t('reset.newCode')}</ButtonLink>
          <p className="text-center text-sm"><Link to="/login" className="font-semibold text-brand hover:underline">{t('recover.back')}</Link></p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="grid gap-5">
          <TextField label={t('reset.title')} type="password" autoComplete="new-password" hint={t('reg.passwordHint')} error={errors.password?.message}
            {...register('password', { required: t('auth.passwordRequired'), minLength: { value: 8, message: t('reg.passwordMin') }, validate: (p) => (/[A-Za-zƏəİıÖöÜüŞşÇçĞğ\u0400-\u04ff]/.test(p) && /\d/.test(p)) || t('reg.passwordMix') })} />
          <TextField label={t('reg.confirm')} type="password" autoComplete="new-password" error={errors.confirm?.message}
            {...register('confirm', { required: t('reg.confirmRequired'), validate: (c) => c === watch('password') || t('reg.mismatch') })} />
          {err && <ErrorBanner>{err}</ErrorBanner>}
          {done && <SuccessBanner>{t('reset.done')}</SuccessBanner>}
          <Button type="submit" size="lg" loading={isSubmitting} disabled={done}>{t('reset.submit')}</Button>
        </form>
      )}
    </AuthLayout>
  );
}
