import type { Tri } from '@/config/uiStrings';

/** Kartlar, forma girişi və əlavə səhifə: [az, kk, en]. */
export const UI_MISC = {
  // Kartlar
  'card.download': ['Endir', 'Жүктеу', 'Download'],
  'card.open': ['Aç', 'Ашу', 'Open'],

  // /f/:slug
  'formEntry.seo': ['Form', 'Форма', 'Form'],
  'formEntry.forms': ['Formlar', 'Формалар', 'Forms'],
  'formEntry.notFound': ['Form tapılmadı', 'Форма табылмады', 'Form not found'],
  'formEntry.notFoundUser': ['Bu form mövcud deyil, bağlanıb və ya sizin üçün nəzərdə tutulmayıb.', 'Бұл форма жоқ, жабылған немесе сіз үшін арналмаған.', 'This form does not exist, has been closed, or is not meant for you.'],
  'formEntry.notFoundGuest': ['Bu form mövcud deyil, bağlanıb və ya yalnız qeydiyyatlı istifadəçilər üçündür. Qeydiyyatlısınızsa, daxil olub yenidən yoxlayın.', 'Бұл форма жоқ, жабылған немесе тек тіркелген пайдаланушыларға арналған. Тіркелген болсаңыз, кіріп, қайта тексеріңіз.', 'This form does not exist, has been closed, or is only for registered users. If you are registered, log in and try again.'],
  'formEntry.login': ['Daxil ol', 'Кіру', 'Log in'],
  'formEntry.viewAnswers': ['Cavablarıma bax', 'Жауаптарымды көру', 'View my responses'],
  'formEntry.sent': ['Cavabınız göndərildi', 'Жауабыңыз жіберілді', 'Your response has been sent'],
  'formEntry.already': ['Siz bu formu artıq doldurmusunuz', 'Сіз бұл форманы бұрын толтырғансыз', 'You have already filled in this form'],
  'formEntry.thanks': ['Təşəkkür edirik!', 'Рахмет!', 'Thank you!'],
  'formEntry.onceOnly': ['Hər form yalnız bir dəfə doldurula bilər. Göndərdiyiniz cavablara baxa bilərsiniz.', 'Әр форманы тек бір рет толтыруға болады. Жіберген жауаптарыңызды көре аласыз.', 'Each form can only be filled in once. You can view the responses you sent.'],
  'formEntry.closed': ['Bu formun qəbul müddəti bitib', 'Бұл форманы қабылдау мерзімі аяқталды', 'This form is no longer accepting responses'],
  'formEntry.closedText': ['Yeni form dərc olunduqda “Formlar” bölməsində görünəcək.', 'Жаңа форма жарияланған кезде «Формалар» бөлімінде көрінеді.', 'New forms will appear in the “Forms” section once published.'],
  'formEntry.preview': ['Önizləmə: admin kimi cavab göndərə bilməzsiniz.', 'Алдын ала қарау: әкімші ретінде жауап жібере алмайсыз.', 'Preview: you cannot submit a response as an admin.'],

  // /p/:slug
  'custom.single': ['Səhifə', 'Бет', 'Page'],
  'custom.notFoundText': ['Bu səhifə mövcud deyil və ya gizlədilib.', 'Бұл бет жоқ немесе жасырылған.', 'This page does not exist or has been hidden.'],
} as const satisfies Record<string, Tri>;
