import { useCallback, useEffect, useState } from 'react';
import { BellRing, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';
import { Button, Card } from '@/components/ui';
import { currentPushState, disablePush, enablePush, showLocalTest, type PushState } from '@/lib/push';
import { deletePushSubscription, getPrefs, savePrefs, savePushSubscription, sendTestNotification } from '@/services/notifications';
import { friendlyError } from '@/utils/errors';
import { isConfigured } from '@/lib/supabase';
import { setSoundEnabled, soundEnabled } from '@/lib/tabBadge';
import { useT } from '@/lib/ui18n';

const pushHint: Record<PushState, 'notif.pushUnsupported' | 'notif.pushUnconfigured' | 'notif.pushDenied' | 'notif.pushOff' | 'notif.pushOn'> = {
  unsupported: 'notif.pushUnsupported',
  unconfigured: 'notif.pushUnconfigured',
  denied: 'notif.pushDenied',
  off: 'notif.pushOff',
  on: 'notif.pushOn',
};

/** Push (bu cihaz) və e-poçt bildirişlərini açıb-bağlamaq. Seçimlər serverdə (notification_prefs) saxlanılır. */
export function NotificationSettings() {
  const t = useT();
  const { user } = useAuth();
  const toast = useToast();
  const [push, setPush] = useState<PushState>('off');
  const [emailOn, setEmailOn] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sound, setSound] = useState(soundEnabled);

  const load = useCallback(() => {
    void currentPushState().then(setPush);
    if (isConfigured) getPrefs().then((p) => setEmailOn(p.email)).catch(() => {});
  }, []);
  useEffect(load, [load]);

  if (!user) return null;

  const togglePush = async () => {
    setBusy(true);
    try {
      if (push === 'on') {
        const endpoint = await disablePush();
        if (endpoint) await deletePushSubscription(endpoint);
        await savePrefs(user.uid, { push: false });
        toast.success(t('notif.pushOffToast'));
      } else {
        const keys = await enablePush();
        if (!keys) { setPush(await currentPushState()); toast.error(t('notif.permissionDenied')); return; }
        await savePushSubscription(keys, navigator.userAgent);
        await savePrefs(user.uid, { push: true });
        toast.success(t('notif.pushOnToast'));
      }
      setPush(await currentPushState());
    } catch (e) { toast.error(friendlyError(e)); } finally { setBusy(false); }
  };

  const toggleEmail = async () => {
    const next = !emailOn;
    setEmailOn(next); setBusy(true);
    try { await savePrefs(user.uid, { email: next }); toast.success(next ? t('notif.emailOnToast') : t('notif.emailOffToast')); }
    catch (e) { setEmailOn(!next); toast.error(friendlyError(e)); } finally { setBusy(false); }
  };

  // 1) yerli test (cihaz), 2) serverdən test (tam zəncir). Yalnız birincisi çıxırsa problem serverdədir.
  const test = async () => {
    setBusy(true);
    try {
      const local = await showLocalTest();
      if (!local) { toast.error(t('notif.testFail')); return; }
      await sendTestNotification();
      toast.info(t('notif.testSent'));
    } catch (e) { toast.error(friendlyError(e)); } finally { setBusy(false); }
  };

  const toggleSound = () => { const next = !sound; setSound(next); setSoundEnabled(next); };

  const canPush = push === 'on' || push === 'off';

  return (
    <Card className="mb-4 grid gap-4 p-4 sm:grid-cols-2" aria-label={t('notif.options')}>
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><BellRing className="size-5" aria-hidden /></div>
        <div className="min-w-0 flex-1">
          <p className="font-bold">{t('notif.browser')}</p>
          <p className="text-sm text-muted">{t(pushHint[push])}</p>
          {canPush && <Button className="mt-2" size="sm" variant={push === 'on' ? 'secondary' : 'primary'} disabled={busy} onClick={togglePush}>{push === 'on' ? t('notif.disable') : t('notif.enable')}</Button>}
          {push === 'on' && <Button className="ml-2 mt-2" size="sm" variant="ghost" disabled={busy} onClick={test}>{t('notif.test')}</Button>}
        </div>
      </div>
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Mail className="size-5" aria-hidden /></div>
        <div className="min-w-0 flex-1">
          <p className="font-bold">{t('notif.email')}</p>
          <p className="text-sm text-muted">{t('notif.emailText')}</p>
          <Button className="mt-2" size="sm" variant={emailOn ? 'secondary' : 'primary'} disabled={busy} onClick={toggleEmail}>{emailOn ? t('notif.disable') : t('notif.enable')}</Button>
          <Button className="ml-2 mt-2" size="sm" variant="ghost" onClick={toggleSound} aria-pressed={sound}>{sound ? t('notif.soundOn') : t('notif.soundOff')}</Button>
        </div>
      </div>
    </Card>
  );
}
