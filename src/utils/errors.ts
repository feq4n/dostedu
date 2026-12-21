import { NotConfiguredError } from '@/lib/supabase';
import { readDemoSession } from '@/lib/demoAuth';
import { UploadError } from '@/utils/upload';
import { tr } from '@/lib/ui18n';
import type { UiKey } from '@/config/uiStrings';

/** Serverin (migrations/*.sql) qaytardığı sabit kodlu mesajlar → tərcümə açarı. */
const SERVER_MESSAGES: Record<string, UiKey> = {
  // Formlar (supabase/migrations/20261004000003_native_forms.sql)
  'form-unavailable': 'err.formUnavailable',
  'form-closed': 'err.formClosed',
  'form-not-allowed': 'err.formNotAllowed',
  'form-already-submitted': 'err.formAlreadySubmitted',
  'invalid-answers': 'err.invalidAnswers',
  'invalid-form': 'err.invalidForm',
  'login-required': 'err.loginRequired',
  // Əməkdaşlara mesajlar (supabase/migrations/20261007000001_staff_messages.sql)
  'invalid-recipient': 'err.invalidRecipient',
  'message-self': 'err.messageSelf',
  'message-rate-limit': 'err.messageRateLimit',
  'message-immutable': 'err.messageImmutable',
  'invalid-staff-account': 'err.invalidStaffAccount',
  'invalid-message': 'err.invalidMessage',
  'invalid-sender-name': 'err.invalidSenderName',
  'invalid-sender-group': 'err.invalidSenderGroup',
  'captcha-failed': 'err.captcha',
  'email-domain-not-allowed': 'err.emailDomain',
  'guest-no-reply': 'err.guestNoReply',
  'reply-not-allowed': 'err.replyNotAllowed',
  'invalid-college': 'err.invalidCollege',
  'super-admin-protected': 'err.superAdmin',
  'file-missing': 'err.fileMissing',
  'file-too-large': 'err.fileTooLarge',
  'file-type-mismatch': 'err.fileTypeMismatch',
};

/** İstifadəçiyə texniki detalları göstərmədən, cari dildə aydın mesaj qaytarır. */
export function friendlyError(err: unknown): string {
  if (err instanceof NotConfiguredError) {
    return readDemoSession() ? tr('err.demo') : tr('err.notConfigured');
  }
  if (err instanceof UploadError) return err.message;
  const e = (typeof err === 'object' && err ? err : {}) as { code?: unknown; name?: unknown; message?: unknown; status?: unknown };
  const code = e.code ? String(e.code) : '';
  const name = e.name ? String(e.name) : '';
  const message = e.message ? String(e.message) : '';

  const serverKey = SERVER_MESSAGES[message];
  if (serverKey) return tr(serverKey);

  if (code === 'invalid-college') return tr('err.invalidCollege');

  if (name === 'AuthRetryableFetchError' || /failed to fetch|networkerror|load failed/i.test(message)) {
    return tr('err.network');
  }

  switch (code) {
    // ---- Supabase Auth
    case 'invalid_credentials':
    case 'user_not_found':
      return tr('err.invalidCredentials');
    case 'email_not_confirmed':
      return tr('err.emailNotConfirmed');
    case 'user_already_exists':
    case 'email_exists':
      return tr('err.userExists');
    case 'otp_invalid':
      return tr('err.otpInvalid');
    case 'otp_expired':
    case 'otp_disabled':
      return tr('err.otpExpired');
    case 'captcha_failed':
      return tr('err.captcha');
    case 'weak_password':
      return tr('err.weakPassword');
    case 'same_password':
      return tr('err.samePassword');
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
    case 'over_sms_send_rate_limit':
    case '429':
      return tr('err.rateLimit');
    case 'session_expired':
    case 'session_not_found':
    case 'bad_jwt':
    case 'PGRST301':
      return tr('err.sessionExpired');
    // ---- Postgres / PostgREST
    case '42501':
    case 'no-rows':
      return tr('err.forbidden');
    case 'PGRST116':
    case '22P02':
      return tr('err.notFound');
    case '23503':
      return tr('err.fkInvalid');
    case '23505':
      return tr('err.duplicate');
    case 'validation_failed':
    case '23514':
    case '23502':
      return tr('err.validation');
    case '57014':
      return tr('err.timeout');
    default:
      return tr('err.unknown');
  }
}
