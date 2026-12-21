import { useEffect, useState, type FormEvent } from 'react';
import { Button, ErrorBanner, SuccessBanner } from '@/components/ui';
import { CodeInput } from '@/components/CodeInput';
import { CAPTCHA_REQUIRED_MESSAGE, Turnstile, useCaptcha } from '@/components/Turnstile';
import { useAuth } from '@/context/AuthContext';
import { useText } from '@/services/siteConfig';
import { friendlyError } from '@/utils/errors';

const RESEND_SECONDS = 60;

interface Props { email: string; onVerified: () => void; onBack: () => void }

/** Şifrə bərpası: e-poçta gələn 6 rəqəmli kodu daxil etmə. Uuğurlu olduğunda Supabase müvəqqəti sessiya açır və yeni şifrə səhifəsinə keçilir. */
export function RecoveryCodeStep({ email, onVerified, onBack }: Props) {
  const t = useText();
  const { verifyRecoveryCode, resetPassword } = useAuth();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [wait, setWait] = useState(RESEND_SECONDS);
  const cap = useCaptcha();

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setErr(''); setInfo('');
    if (!/^\d{6}$/.test(code)) { setErr(t('code.invalid')); return; }
    setBusy(true);
    try { await verifyRecoveryCode(email, code); onVerified(); }
    catch (error) { setErr(friendlyError(error)); }
    finally { setBusy(false); }
  };

  const resend = async () => {
    if (busy || wait > 0) return;
    setErr(''); setInfo('');
    if (cap.missing) { setErr(CAPTCHA_REQUIRED_MESSAGE); return; }
    setBusy(true);
    try {
      await resetPassword(email, cap.token ?? undefined);
      setCode(''); setWait(RESEND_SECONDS); setInfo(t('code.resent'));
    } catch (error) { setErr(friendlyError(error)); }
    finally { cap.reset(); setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <CodeInput value={code} onChange={setCode} disabled={busy} />
      <Turnstile onToken={cap.setToken} resetSignal={cap.resetSignal} />
      {err && <ErrorBanner>{err}</ErrorBanner>}
      {info && <SuccessBanner>{info}</SuccessBanner>}
      <Button type="submit" size="lg" loading={busy}>{t('code.confirmRecovery')}</Button>
      <Button type="button" variant="secondary" onClick={resend} disabled={busy || wait > 0}>
        {wait > 0 ? t('code.resendWait', { n: wait }) : t('code.resend')}
      </Button>
      <p className="text-center text-sm text-muted">{t('code.notArrived')} <button type="button" className="font-semibold text-brand hover:underline" onClick={onBack}>{t('code.goBack')}</button>.</p>
    </form>
  );
}
