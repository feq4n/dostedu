export type NotificationLanguage = 'az' | 'kk' | 'en';

const EMAIL = {
  az: {
    message: 'YENİ MESAJ', reply: 'MESAJA CAVAB', generic: 'BİLDİRİŞ',
    open: 'DostEdu-da aç', settings: 'Bildiriş seçimlərini kabinetdə «Bildirişlər» bölməsindən dəyişə bilərsiniz.',
    code: 'Kodu kopyalamaq üçün üzərinə toxunub saxlayın (kompüterdə iki dəfə klikləyin).',
    link: 'Düymə işləmirsə, bu ünvanı brauzerin ünvan sətrinə köçürün:',
    footer: 'Bu məktub DostEdu saytı tərəfindən avtomatik göndərilib. Zəhmət olmasa cavab yazmayın.',
  },
  kk: {
    message: 'ЖАҢА ХАБАРЛАМА', reply: 'ХАБАРЛАМАҒА ЖАУАП', generic: 'ХАБАРЛАМА',
    open: 'DostEdu сайтында ашу', settings: 'Хабарландыру параметрлерін жеке кабинеттегі «Хабарландырулар» бөлімінен өзгертуге болады.',
    code: 'Кодты көшіру үшін оны басып тұрыңыз (компьютерде екі рет басыңыз).',
    link: 'Түйме жұмыс істемесе, осы мекенжайды браузерге көшіріңіз:',
    footer: 'Бұл хат DostEdu сайты арқылы автоматты түрде жіберілді. Жауап бермеңіз.',
  },
  en: {
    message: 'NEW MESSAGE', reply: 'MESSAGE REPLY', generic: 'NOTIFICATION',
    open: 'Open in DostEdu', settings: 'You can change notification preferences in the “Notifications” section of your dashboard.',
    code: 'To copy the code, tap and hold it (or double-click on a computer).',
    link: 'If the button does not work, copy this address into your browser:',
    footer: 'This email was sent automatically by the DostEdu website. Please do not reply.',
  },
} as const;

export function notificationEmailLabels(lang: NotificationLanguage) {
  return EMAIL[lang] ?? EMAIL.az;
}

/** Translate only known built-in notification title templates; preserve admin-authored custom titles. */
export function localizeNotificationTitle(title: string, kind: string, lang: NotificationLanguage): string {
  if (lang === 'az') return title;
  const t = title.trim();
  if (kind === 'message') {
    const match = /^(?:(?:DostEdu|Sosial İş):\s*)?(.*?)\s+sizə mesaj göndərdi$/i.exec(t);
    if (match) return lang === 'kk'
      ? `DostEdu: ${match[1]} сізге хабарлама жіберді`
      : `DostEdu: ${match[1]} sent you a message`;
  }
  if (kind === 'message' && /^DostEdu:\s*təsdiqlənməmiş qonaq mesajı \((.*?)\)$/i.test(t)) {
    const sender = t.replace(/^DostEdu:\s*təsdiqlənməmiş qonaq mesajı \((.*?)\)$/i, '$1');
    return lang === 'kk' ? `DostEdu: расталмаған қонақ хабарламасы (${sender})` : `DostEdu: unverified guest message (${sender})`;
  }
  if (kind === 'reply') {
    const match = /^(?:(?:DostEdu|Sosial İş):\s*)?(.*?)\s+cavab yazdı$/i.exec(t);
    if (match) return lang === 'kk'
      ? `DostEdu: ${match[1]} жауап берді`
      : `DostEdu: ${match[1]} replied`;
  }
  if (/^DostEdu:\s*mesajınız oxundu$/i.test(t)) return lang === 'kk' ? 'DostEdu: хабарламаңыз оқылды' : 'DostEdu: your message was read';
  if (/^DostEdu:\s*yeni form açıldı$/i.test(t)) return lang === 'kk' ? 'DostEdu: жаңа форма ашылды' : 'DostEdu: a new form is available';
  if (/^Yeni mesaj:\s*(.*)$/i.test(t)) {
    const sender = t.replace(/^Yeni mesaj:\s*/i, '');
    return lang === 'kk' ? `Жаңа хабарлама: ${sender}` : `New message: ${sender}`;
  }
  return title;
}
