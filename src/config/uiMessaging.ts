import type { Tri } from '@/config/uiStrings';

/** Əməkdaşlara mesaj formu, yoxlama mesajları və CAPTCHA: [az, kk, en]. */
export const UI_MESSAGING = {
  'msg.v.nameEmpty': ['Ad və soyad boş ola bilməz', 'Аты-жөні бос болмауы керек', 'Full name cannot be empty'],
  'msg.v.nameMax': ['Ad və soyad ən çox {n} simvol ola bilər', 'Аты-жөні ең көбі {n} таңба болуы мүмкін', 'Full name can be at most {n} characters'],
  'msg.v.groupEmpty': ['Kollec boş ola bilməz', 'Колледж бос болмауы керек', 'College cannot be empty'],
  'msg.v.groupMax': ['Kollec adı ən çox {n} simvol ola bilər', 'Колледж атауы ең көбі {n} таңба болуы мүмкін', 'College name can be at most {n} characters'],
  'msg.v.subjectEmpty': ['Mövzu boş ola bilməz', 'Тақырып бос болмауы керек', 'Subject cannot be empty'],
  'msg.v.subjectMin': ['Mövzu ən azı {n} simvol olmalıdır', 'Тақырып кемінде {n} таңба болуы керек', 'Subject must be at least {n} characters'],
  'msg.v.subjectMax': ['Mövzu ən çox {n} simvol ola bilər', 'Тақырып ең көбі {n} таңба болуы мүмкін', 'Subject can be at most {n} characters'],
  'msg.v.messageEmpty': ['Mesaj boş ola bilməz', 'Хабарлама бос болмауы керек', 'Message cannot be empty'],
  'msg.v.messageMin': ['Mesaj ən azı {n} simvol olmalıdır', 'Хабарлама кемінде {n} таңба болуы керек', 'Message must be at least {n} characters'],
  'msg.v.messageMax': ['Mesaj ən çox {n} simvol ola bilər', 'Хабарлама ең көбі {n} таңба болуы мүмкін', 'Message can be at most {n} characters'],
  'msg.v.recipient': ['Əməkdaşı seçin', 'Қызметкерді таңдаңыз', 'Select a staff member'],

  'msg.sent': ['Mesajınız göndərildi.', 'Хабарламаңыз жіберілді.', 'Your message has been sent.'],
  'msg.to': ['Kimə', 'Кімге', 'To'],
  'msg.name': ['Ad və soyad', 'Аты-жөні', 'Full name'],
  'msg.college': ['Kollec', 'Колледж', 'College'],
  'msg.guestNote': ['Hesabsız göndərdiyiniz mesajda yazdığınız ad və kollec təsdiqlənmir; əməkdaş onu «təsdiqlənməmiş» kimi görəcək.', 'Тіркелгісіз жіберген хабарламада жазған атыңыз бен колледжіңіз расталмайды; қызметкер оны «расталмаған» деп көреді.', 'For a message sent without an account, the name and college you enter are not verified; the staff member will see them as “unverified”.'],
  'msg.honeypot': ['Bu sahəni boş buraxın', 'Бұл өрісті бос қалдырыңыз', 'Leave this field empty'],
  'msg.subject': ['Mövzu', 'Тақырып', 'Subject'],
  'msg.message': ['Mesaj', 'Хабарлама', 'Message'],
  'msg.cancel': ['Ləğv et', 'Бас тарту', 'Cancel'],
  'msg.send': ['Göndər', 'Жіберу', 'Send'],

  'captcha.required': ['Təhlükəsizlik yoxlamasını (CAPTCHA) tamamlayın.', 'Қауіпсіздік тексеруін (CAPTCHA) аяқтаңыз.', 'Complete the security check (CAPTCHA).'],
  'captcha.loadFail': ['Təhlükəsizlik yoxlaması yüklənmədi. Səhifəni yeniləyin və ya reklam bloklayıcını söndürün.', 'Қауіпсіздік тексеруі жүктелмеді. Бетті жаңартыңыз немесе жарнама блокаторын өшіріңіз.', 'The security check failed to load. Refresh the page or turn off your ad blocker.'],
} as const satisfies Record<string, Tri>;
