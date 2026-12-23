import { describe, expect, it } from 'vitest';
import { localizeNotificationTitle, notificationEmailLabels } from '../src/lib/notificationI18n';

describe('notification i18n', () => {
  it('translates built-in message and reply titles while preserving sender names', () => {
    expect(localizeNotificationTitle('DostEdu: Aysel sizə mesaj göndərdi', 'message', 'en'))
      .toBe('DostEdu: Aysel sent you a message');
    expect(localizeNotificationTitle('Sosial İş: Murat cavab yazdı', 'reply', 'kk'))
      .toBe('DostEdu: Murat жауап берді');
  });

  it('translates fixed notification titles and guest message templates', () => {
    expect(localizeNotificationTitle('DostEdu: mesajınız oxundu', 'message_read', 'en'))
      .toBe('DostEdu: your message was read');
    expect(localizeNotificationTitle('DostEdu: təsdiqlənməmiş qonaq mesajı (Guest)', 'message', 'en'))
      .toBe('DostEdu: unverified guest message (Guest)');
  });

  it('does not overwrite admin-authored custom titles', () => {
    const custom = 'Xüsusi bildiriş başlığı';
    expect(localizeNotificationTitle(custom, 'system', 'en')).toBe(custom);
  });

  it('provides localized email interface labels', () => {
    expect(notificationEmailLabels('en').open).toBe('Open in DostEdu');
    expect(notificationEmailLabels('kk').message).toBe('ЖАҢА ХАБАРЛАМА');
  });
});
