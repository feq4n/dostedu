import { useState, type FormEvent } from 'react';
import { Button, ErrorBanner, SelectField, TextArea, TextField } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { MESSAGE_MAX, SENDER_GROUP_MAX, SENDER_NAME_MAX, SUBJECT_MAX, validateStaffMessageFields } from '@/lib/staffMessages';
import { sendStaffMessage } from '@/services/staffMessages';
import { friendlyError } from '@/utils/errors';
import { Turnstile, useCaptcha } from '@/components/Turnstile';
import { tr, useT } from '@/lib/ui18n';

import { colleges } from '@/utils/labels';

export interface MessageTarget { profileId: string; name: string; jobTitle?: string }

interface Props {
  target?: MessageTarget | null;
  recipients?: MessageTarget[];
  onSent?: () => void;
  onCancel?: () => void;
  onBusyChange?: (busy: boolean) => void;
}

const label = (t: MessageTarget) => (t.jobTitle ? `${t.name} — ${t.jobTitle}` : t.name);

export function StaffMessageForm({ target, recipients = [], onSent, onCancel, onBusyChange }: Props) {
  const u = useT();
  const toast = useToast();
  const { profile } = useAuth();
  const [busy, setBusyState] = useState(false);
  const [recipientId, setRecipientId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestGroup, setGuestGroup] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [website, setWebsite] = useState('');
  const cap = useCaptcha();

  const profileName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : '';
  const nameLocked = !!profileName;
  const groupLocked = !!profile?.college;
  const senderName = nameLocked ? profileName : guestName;
  const senderGroup = groupLocked ? colleges[profile!.college!] : guestGroup;
  const effectiveRecipient = target?.profileId ?? recipientId;

  const fields = { recipientId: effectiveRecipient, senderName, senderGroup, subject, message };
  const errors = submitted ? validateStaffMessageFields(fields) : {};

  const setBusy = (v: boolean) => { setBusyState(v); onBusyChange?.(v); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setSubmitted(true);
    setServerError('');
    if (Object.keys(validateStaffMessageFields(fields)).length) return;
    // CAPTCHA yalnız hesabsız (qonaq) göndərişlər üçündür; daxil olmuş istifadəçi Supabase sessiyası ilə təsdiqlənir.
    if (!profile && cap.missing) { setServerError(tr('captcha.required')); return; }
    setBusy(true);
    try {
      await sendStaffMessage({ ...fields, website, captchaToken: profile ? undefined : cap.token ?? undefined });
      toast.success(u('msg.sent'));
      setSubject('');
      setMessage('');
      setSubmitted(false);
      onSent?.();
    } catch (err) {
      setServerError(friendlyError(err));
    } finally {
      cap.reset();
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-4">
      {target
        ? <TextField label={u('msg.to')} value={label(target)} readOnly />
        : (
          <SelectField label={u('msg.to')} value={recipientId} onChange={(e) => setRecipientId(e.target.value)} disabled={busy} error={errors.recipient}>
            <option value="">{u('msg.v.recipient')}</option>
            {recipients.map((r) => <option key={r.profileId} value={r.profileId}>{label(r)}</option>)}
          </SelectField>
        )}
      <TextField label={u('msg.name')} value={senderName} onChange={(e) => setGuestName(e.target.value)} readOnly={nameLocked} maxLength={SENDER_NAME_MAX}
        autoComplete="name" disabled={busy} error={errors.senderName} />
      <TextField label={u('msg.college')} value={senderGroup} onChange={(e) => setGuestGroup(e.target.value)} readOnly={groupLocked} maxLength={SENDER_GROUP_MAX}
        autoComplete="off" disabled={busy} error={errors.senderGroup} />
      {!profile && <p className="text-sm text-muted" data-testid="guest-unverified-note">{u('msg.guestNote')}</p>}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>{u('msg.honeypot')}<input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} data-testid="honeypot" /></label>
      </div>
      <TextField label={u('msg.subject')} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={SUBJECT_MAX} autoComplete="off" disabled={busy}
        error={errors.subject} hint={`${subject.length} / ${SUBJECT_MAX}`} />
      <TextArea label={u('msg.message')} rows={6} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={MESSAGE_MAX} disabled={busy}
        error={errors.message} hint={`${message.length} / ${MESSAGE_MAX}`} />
      {!profile && <Turnstile onToken={cap.setToken} resetSignal={cap.resetSignal} />}
      {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
        {onCancel && <Button variant="secondary" className="w-full sm:w-auto" onClick={onCancel} disabled={busy}>{u('msg.cancel')}</Button>}
        <Button type="submit" className="w-full sm:w-auto" loading={busy}>{u('msg.send')}</Button>
      </div>
    </form>
  );
}
