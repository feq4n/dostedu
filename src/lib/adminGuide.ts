import { L } from '@/lib/lang';
import type { Role } from '@/types';

export interface GuideStep {
  id: string;
  title: string;
  summary: string;
  points: string[];
  to?: string;
  adminOnly?: boolean;
}

const buildGuideSteps = (): GuideStep[] => [
  {
    id: 'start',
    title: L('Panelə giriş və menyu', 'Панельге кіру және мәзір', 'Dashboard and navigation'),
    summary: L('Panelin necə qurulduğunu və bölmələr arasında necə keçid ediləcəyini öyrənin.', 'Панель құрылымын және бөлімдер арасында ауысуды үйреніңіз.', 'Learn how the dashboard is organized and how to navigate between sections.'),
    points: [
      L('Aşağıdakı yuvarlaq düymələr əsas bölmələrdir. Digər bölmələr üç nöqtəli “Menyu” düyməsindədir.', 'Төмендегі дөңгелек түймелер негізгі бөлімдер. Қалған бөлімдер үш нүктелі “Мәзір” түймесінде орналасқан.', 'The round buttons below are the main sections. Other sections are under the three-dot “Menu” button.'),
      L('Yuxarıdakı yol xətti hazırkı bölməni göstərir. Loqo və “Sayta qayıt” keçidi ictimai saytın ana səhifəsinə aparır.', 'Жоғарғы навигация жолы ағымдағы бөлімді көрсетеді. Логотип пен “Сайтқа оралу” сілтемесі жалпыға ортақ сайттың басты бетіне апарады.', 'The breadcrumb shows your current section. The logo and “Return to site” link take you to the public home page.'),
      L('Rolunuz Admin və ya Redaktordur. Redaktor elan, material, tədbir və öz mesajlarını idarə edir. Digər bölmələr yalnız adminə açıqdır.', 'Сіздің рөліңіз — Әкімші немесе Редактор. Редактор хабарландыруларды, материалдарды, іс-шараларды және өз хабарламаларын басқарады. Қалған бөлімдер тек әкімшіге қолжетімді.', 'Your role is Admin or Editor. Editors manage announcements, materials, events and their own messages. Other sections are admin-only.'),
      L('“Bələdçi” bölməsi menyuda həmişə mövcuddur; istənilən vaxt buraya qayıda bilərsiniz.', '“Нұсқаулық” бөлімі мәзірде әрдайым қолжетімді; оған кез келген уақытта қайта орала аласыз.', 'The “Guide” section is always available in the menu, so you can return to it at any time.'),
    ],
    to: '/admin',
  },
  {
    id: 'announcements',
    title: L('Elanlar', 'Хабарландырулар', 'Announcements'),
    summary: L('Elan yaradın, qaralama kimi saxlayın və yayımlayın.', 'Хабарландыру жасап, жоба ретінде сақтап, жариялаңыз.', 'Create announcements, save drafts and publish them.'),
    points: [
      L('Elan əlavə edin, redaktə edin və ya silin. Qaralamalar yalnız paneldə görünür, ictimai saytda göstərilmir.', 'Хабарландыруды қосыңыз, өңдеңіз немесе жойыңыз. Жобалар тек панельде көрінеді, жария сайтта көрсетілмейді.', 'Add, edit or delete announcements. Drafts are visible only in the dashboard, not on the public site.'),
      L('Kateqoriyanı düzgün seçin: ümumi, tədris, imtahan, tələbə həyatı və ya təcrübə.', 'Санатты дұрыс таңдаңыз: жалпы, оқу, емтихан, студенттік өмір немесе тәжірибе.', 'Choose the correct category: general, learning, exams, student life or internships.'),
      L('Vacib elanlar ictimai səhifədə siyahının əvvəlində göstərilir. Bu seçimi yalnız həqiqətən vacib elanlar üçün istifadə edin.', 'Маңызды хабарландырулар жария беттегі тізімнің басында көрсетіледі. Бұл параметрді тек шынымен маңызды хабарландыруларға қолданыңыз.', 'Important announcements appear at the top of the public list. Use this option only for genuinely important announcements.'),
      L('Yayımladıqdan sonra elanın ictimai səhifədə düzgün göründüyünü yoxlayın.', 'Жариялағаннан кейін хабарландырудың жалпыға ортақ бетте дұрыс көрсетілгенін тексеріңіз.', 'After publishing, check that the announcement appears correctly on the public page.'),
    ],
    to: '/admin/announcements',
  },
  {
    id: 'materials',
    title: L('Tədris materialları', 'Оқу материалдары', 'Learning materials'),
    summary: L('Fayl yükləyin və ya xarici keçid əlavə edin.', 'Файл жүктеңіз немесе сыртқы сілтеме қосыңыз.', 'Upload a file or add an external link.'),
    points: [
      L('PDF, Word, PowerPoint, Excel, TXT və ZIP fayllarını birbaşa yükləyə bilərsiniz. Video və xarici resurslar üçün keçid əlavə edin.', 'PDF, Word, PowerPoint, Excel, TXT және ZIP файлдарын тікелей жүктеуге болады. Бейне немесе сыртқы ресурс үшін сілтеме қосыңыз.', 'You can upload PDF, Word, PowerPoint, Excel, TXT and ZIP files directly. Add a link for videos or external resources.'),
      L('Hər materialın başlığını, fənnini və növünü düzgün qeyd edin. Tələbələr materialları bu məlumatlara görə axtarırlar.', 'Әр материалдың тақырыбын, пәнін және түрін дұрыс көрсетіңіз. Студенттер материалдарды осы мәліметтер бойынша іздейді.', 'Enter each material’s title, subject and type accurately. Students use this information to search.'),
      L('Tələbələrin yanlış fayldan istifadə etməməsi üçün köhnəlmiş və ya səhv yüklənmiş materialı silin.', 'Студенттер қате файлды ашпауы үшін ескірген немесе қате жүктелген материалды жойыңыз.', 'Remove outdated or incorrectly uploaded materials so students do not use the wrong file.'),
    ],
    to: '/admin/materials',
  },
  {
    id: 'events',
    title: L('Tədbirlər', 'Іс-шаралар', 'Events'),
    summary: L('Seminar, konfrans və digər tədbirləri planlaşdırın.', 'Семинар, конференция және басқа іс-шараларды жоспарлаңыз.', 'Plan seminars, conferences and other events.'),
    points: [
      L('Tədbirin başlığını, kateqoriyasını, tarixini və yerini doldurun.', 'Іс-шараның тақырыбын, санатын, күнін және орнын толтырыңыз.', 'Enter the event title, category, date and location.'),
      L('Yalnız tarixi gələcəkdə olan tədbirlər “Yaxın tədbir” sayına düşür və ana səhifədə göstərilir.', 'Тек болашақ күнге жоспарланған іс-шаралар «Жақында болатын іс-шаралар» қатарына қосылып, басты бетте көрсетіледі.', 'Only future events count as upcoming and appear on the home page.'),
      L('Tarix və ya yer dəyişdikdə tədbiri dərhal yeniləyin, çünki giriş etmiş tələbələr qeydiyyatdan keçə bilir.', 'Күні немесе орны өзгерсе, іс-шараны дереу жаңартыңыз, себебі жүйеге кірген студенттер тіркеле алады.', 'Update the event immediately if its date or location changes, because signed-in students can register.'),
    ],
    to: '/admin/events',
  },
  {
    id: 'inbox',
    title: L('Mesajlarım', 'Хабарламаларым', 'My messages'),
    summary: L('İstifadəçilərin və qonaqların sizə göndərdiyi müraciətlərə cavab verin.', 'Пайдаланушылар мен қонақтар жіберген өтініштерге жауап беріңіз.', 'Reply to messages sent by users and guests.'),
    points: [
      L('Əlaqə və əməkdaşlar səhifəsindən sizə ünvanlanan mesajlar burada görünür. Oxunmamış mesaj sayı menyuda göstərilir.', 'Байланыс және қызметкерлер беттерінен сізге жіберілген хабарламалар осында көрінеді. Оқылмаған хабарламалар саны мәзірде көрсетіледі.', 'Messages addressed to you from the Contact and Staff pages appear here. The menu shows the unread count.'),
      L('Qonaqlar da giriş etmədən mesaj göndərə bilir, mesajda göndərənin adı və kolleci saxlanılır.', 'Қонақтар да жүйеге кірмей хабарлама жібере алады; жіберушінің аты мен колледжі сақталады.', 'Guests can send messages without signing in; the sender’s name and college are stored.'),
      L('Mesajı açdıqda göndərən oxunduğunu görür, cavab yazdıqda isə bildiriş alır.', 'Хабарламаны ашқанда жіберуші оның оқылғанын көреді, ал жауап берілгенде хабарлама алады.', 'When you open a message, the sender sees it as read; when you reply, they receive a notification.'),
    ],
    to: '/admin/inbox',
  },
  {
    id: 'forms',
    title: L('Formlar', 'Пішіндер', 'Forms'),
    summary: L('Sorğu və qeydiyyat formları qurun, cavabları yükləyin.', 'Сауалнама және тіркелу пішіндерін жасап, жауаптарды жүктеңіз.', 'Build surveys and registration forms, then export responses.'),
    points: [
      L('Sualları özünüz qurursunuz.', 'Сұрақтарды өзіңіз құрастырасыз.', 'You create the questions yourself.'),
      L('İstifadəçilər yalnız “Dərc olunub” statusunda olan formları görür. Qaralamanı hazır olana qədər dərc etməyin.', 'Пайдаланушылар тек «Жарияланды» мәртебесіндегі пішіндерді көреді. Дайын болғанша жобаны жарияламаңыз.', 'Users can see only forms marked “Published”. Do not publish a draft until it is ready.'),
      L('Cavablara baxa və CSV kimi yükləyə bilərsiniz. Giriş etmiş istifadəçinin cavabında ad və e-poçt görünür, qonaq cavabları isə anonimdir.', 'Жауаптарды қарап, CSV ретінде жүктей аласыз. Жүйеге кірген пайдаланушының аты мен электрондық поштасы көрінеді, ал қонақ жауаптары анонимді.', 'You can review and download responses as CSV. Signed-in users’ names and emails are shown; guest responses are anonymous.'),
      L('Formun paylaşım linki giriş tələb etmir.', 'Пішіннің бөлісу сілтемесі жүйеге кіруді талап етпейді.', 'The form’s share link does not require sign-in.'),
    ],
    to: '/admin/forms',
    adminOnly: true,
  },
  {
    id: 'team',
    title: L('Əməkdaşlar', 'Қызметкерлер', 'Staff'),
    summary: L('Koordinator, müəllim və əməkdaşların siyahısı.', 'Үйлестірушілер, оқытушылар және қызметкерлер тізімі.', 'Directory of coordinators, teachers and staff.'),
    points: [
      L('Əməkdaşı əlavə edin, sıralayın, gizləyin və ya silin. Gizlədilmiş əməkdaş ictimai səhifədə görünmür.', 'Қызметкерді қосыңыз, реттеңіз, жасырыңыз немесе жойыңыз. Жасырылған қызметкер жария бетте көрсетілмейді.', 'Add, reorder, hide or remove staff. Hidden staff do not appear on the public page.'),
      L('Əməkdaşlara mesaj göndərmə bu siyahıya bağlıdır, ona görə əlaqə məlumatları aktual olmalıdır.', 'Қызметкерлерге хабарлама жіберу осы тізімге байланысты, сондықтан байланыс деректері жаңартылған болуы керек.', 'Staff messaging depends on this directory, so contact details must stay current.'),
    ],
    to: '/admin/team',
    adminOnly: true,
  },
  {
    id: 'faq-footer',
    title: L('SSS və Footer', 'Жиі қойылатын сұрақтар және Footer', 'FAQ and footer'),
    summary: L('Tez-tez verilən suallar və saytın alt hissəsi.', 'Жиі қойылатын сұрақтар және сайттың төменгі бөлігі.', 'Frequently asked questions and the site footer.'),
    points: [
      L('SSS bölməsində sual və cavabları əlavə edin. Sualların sırası ictimai səhifədə də belə görünür.', 'Жиі қойылатын сұрақтар бөліміне сұрақтар мен жауаптарды қосыңыз. Олардың реті жария бетте де сақталады.', 'Add questions and answers to the FAQ section. Their order is preserved on the public page.'),
      L('Footer bölməsində saytın alt hissəsindəki keçidləri və mətnləri idarə edin.', 'Footer бөлімінде сайттың төменгі бөлігіндегі сілтемелер мен мәтіндерді басқарыңыз.', 'Manage links and text in the website footer.'),
    ],
    to: '/admin/faq',
    adminOnly: true,
  },
  {
    id: 'appearance',
    title: L('Görünüş və tənzimləmələr', 'Көрініс пен баптаулар', 'Appearance and settings'),
    summary: L('Rənglər, mətnlər, menyu, ana səhifə və funksiyalar.', 'Түстер, мәтіндер, мәзір, басты бет және мүмкіндіктер.', 'Colors, text, navigation, home page and features.'),
    points: [
      L('Dəyişikliklər saxlamazdan əvvəl bütün saytda canlı önizləmə kimi göstərilir. Səhifədən çıxdıqda və ya saxladıqda önizləmə söndürülür.', 'Өзгерістер сақтауға дейін бүкіл сайтта алдын ала көрсетіледі. Беттен шыққанда немесе сақтағанда алдын ала көру өшеді.', 'Changes are previewed across the site before saving. Preview ends when you leave the page or save.'),
      L('Dəyişiklikləri yalnız “Saxla” düyməsi ilə tətbiq edin. Hər saxlama tarixçəyə yazılır.', 'Өзгерістерді тек «Сақтау» түймесімен қолданыңыз. Әр сақтау тарихқа жазылады.', 'Apply changes only with the “Save” button. Each save is recorded in history.'),
      L('Bölmələr: Rənglər, Şrift və forma, Mətnlər, Menyu, Ana səhifə, Funksiyalar, Brend, SEO, Kateqoriya və zəng, Qeydiyyat, Bildirişlər, DostEdu AI, CSS və ehtiyat, Tarixçə.', 'Бөлімдер: Түстер, Қаріп пен пішін, Мәтіндер, Мәзір, Басты бет, Функциялар, Бренд, SEO, Санаттар мен белгілер, Тіркелу, Хабарландырулар, DostEdu AI, CSS және сақтық көшірме, Тарих.', 'Sections: Colors, Typography and layout, Texts, Menu, Home page, Features, Brand, SEO, Categories and badges, Registration, Notifications, DostEdu AI, CSS and backup, History.'),
      L('Tarixçədə köhnə versiyaya qayıda bilərsiniz. Seçmə bərpa ilə yalnız lazım olan bölmələri qaytarmaq olur.', 'Тарихтан алдыңғы нұсқаға оралуға болады. Таңдамалы қалпына келтіру арқылы тек қажетті бөлімдерді қайтаруға болады.', 'You can restore an earlier version from history. Selective restore lets you recover only the sections you need.'),
      L('Önizləmə linki saxlanmamış qaralamanı 48 saat müddətinə başqasına göstərməyə imkan verir.', 'Алдын ала қарау сілтемесі сақталмаған жобаны басқа адамдарға 48 сағат көрсетуге мүмкіндік береді.', 'A preview link lets others view an unsaved draft for 48 hours.'),
      L('Funksiyalar bölməsində texniki iş rejimini işə salsanız, admin və redaktordan başqa hamı növbə səhifəsi görür.', 'Функциялар бөлімінде техникалық қызмет режимін қоссаңыз, әкімші мен редактордан басқалардың барлығы қызмет көрсету бетін көреді.', 'If you enable maintenance mode under Features, everyone except admins and editors sees the maintenance page.'),
    ],
    to: '/admin/appearance',
    adminOnly: true,
  },
  {
    id: 'pages',
    title: L('Əlavə səhifələr', 'Қосымша беттер', 'Custom pages'),
    summary: L('Kod yazmadan yeni səhifə yaradın.', 'Код жазбай жаңа бет жасаңыз.', 'Create new pages without coding.'),
    points: [
      L('Qəbul qaydaları, əlaqə qrafiki kimi səhifələri burada yaradın. Səhifə /p/ünvan şəklində açılır.', 'Қабылдау ережелері немесе байланыс кестесі сияқты беттерді осында жасаңыз. Бет /p/address түрінде ашылады.', 'Create pages such as admission rules or contact hours here. Pages use the /p/address path.'),
      L('Səhifəni menyuya əlavə etmək üçün Görünüş və tənzimləmələr, Menyu bölməsində /p/ünvan keçidini yazın.', 'Бетті мәзірге қосу үшін Көрініс пен баптаулар → Мәзір бөлімінде /p/address сілтемесін енгізіңіз.', 'To add a page to the menu, enter its /p/address link under Appearance and settings → Menu.'),
    ],
    to: '/admin/pages',
    adminOnly: true,
  },
  {
    id: 'users',
    title: L('İstifadəçilər və rollar', 'Пайдаланушылар және рөлдер', 'Users and roles'),
    summary: L('Hesabları və rolları idarə edin.', 'Тіркелгілер мен рөлдерді басқарыңыз.', 'Manage accounts and roles.'),
    points: [
      L('Hər yeni hesab Tələbə rolu ilə açılır. Rolu yalnız admin dəyişə bilər.', 'Әрбір жаңа тіркелгі Студент рөлімен ашылады. Рөлді тек әкімші өзгерте алады.', 'Every new account starts with the Student role. Only an admin can change the role.'),
      L('Admin rolunu yalnız tam etibar etdiyiniz şəxsə verin, çünki admin bütün sayta və istifadəçilərə çıxış əldə edir.', 'Әкімші рөлін тек толық сенетін адамға беріңіз, себебі әкімші бүкіл сайт пен пайдаланушыларға қол жеткізеді.', 'Give the Admin role only to someone you fully trust, because admins can access the entire site and all users.'),
      L('Rol dəyişiklikləri hərəkət jurnalına yazılır.', 'Рөл өзгерістері әрекеттер журналына жазылады.', 'Role changes are recorded in the activity log.'),
    ],
    to: '/admin/users',
    adminOnly: true,
  },
  {
    id: 'messages',
    title: L('Əlaqə mesajları', 'Байланыс хабарламалары', 'Contact messages'),
    summary: L('Əlaqə formasından gələn mesajlar.', 'Байланыс формасынан келген хабарламалар.', 'Messages submitted through the contact form.'),
    points: [
      L('Əlaqə formasından gələn bütün mesajlar burada toplanır və oxunmamış sayı menyuda göstərilir.', 'Байланыс формасынан келген барлық хабарлама осында жиналады, оқылмаған саны мәзірде көрсетіледі.', 'All contact-form messages are collected here, and the unread count appears in the menu.'),
      L('Bu bölmə yalnız adminə görünür. Əməkdaşa ünvanlanan mesajlar isə həmin əməkdaşın “Mesajlarım” bölməsinə düşür.', 'Бұл бөлім тек әкімшіге көрінеді. Қызметкерге жіберілген хабарламалар сол қызметкердің «Менің хабарламаларым» бөліміне түседі.', 'This section is visible only to admins. Messages addressed to staff appear in that staff member’s “My messages” section.'),
    ],
    to: '/admin/messages',
    adminOnly: true,
  },
  {
    id: 'activity',
    title: L('Hərəkət jurnalı', 'Әрекеттер журналы', 'Activity log'),
    summary: L('Kim, nə vaxt, nəyi dəyişib.', 'Кім, қашан және нені өзгертті.', 'Who changed what and when.'),
    points: [
      L('Jurnalda sayt tənzimləmələri və məzmun əməliyyatları (elan, material, tədbir, form, əməkdaş, əlavə səhifə, rol) ayrıca göstərilir.', 'Журналда сайт баптаулары мен мазмұн әрекеттері (хабарландыру, материал, іс-шара, пішін, қызметкер, қосымша бет, рөл) бөлек көрсетіледі.', 'The log separates site settings from content actions (announcements, materials, events, forms, staff, custom pages and roles).'),
      L('Sayt tənzimləmələrində hər dəyişikliyin fərqini və iki versiyanın müqayisəsini görə bilərsiniz.', 'Сайт баптауларында әр өзгерістің айырмасын және екі нұсқаның салыстыруын көре аласыз.', 'For site settings, you can inspect each change and compare two versions.'),
      L('Məzmun jurnalını bazadakı tətiklər yazır, müştəri tərəfdən dəyişdirmək olmur. Son 5000 sətir saxlanılır.', 'Мазмұн журналын дерекқор триггерлері жазады, оны клиент жағынан өзгерту мүмкін емес. Соңғы 5000 жазба сақталады.', 'Database triggers write the content log; it cannot be modified from the client. The latest 5,000 entries are retained.'),
      L('Nəsə səhv getdikdə əvvəlcə jurnala baxın, kimin nəyi dəyişdiyini oradan tapacaqsınız.', 'Бірдеңе дұрыс болмаса, алдымен журналды тексеріңіз: кімнің нені өзгерткенін сол жерден табасыз.', 'If something goes wrong, check the log first to see who changed what.'),
    ],
    to: '/admin/activity',
    adminOnly: true,
  },
];

export const GUIDE_STEPS: GuideStep[] = buildGuideSteps();
export const guideSteps = (role: Role): GuideStep[] => buildGuideSteps().filter((s) => !s.adminOnly || role === 'admin');

export interface GuideProgress { done: number; total: number; percent: number; complete: boolean }

export function computeProgress(steps: GuideStep[], read: ReadonlySet<string>): GuideProgress {
  const total = steps.length;
  const done = steps.reduce((n, s) => n + (read.has(s.id) ? 1 : 0), 0);
  const percent = total === 0 ? 0 : Math.floor((done / total) * 100);
  return { done, total, percent, complete: total > 0 && done === total };
}

export const guideStorageKey = (uid: string) => `dostedu:admin-guide:${uid}`;

export function parseRead(raw: string): Set<string> {
  if (!raw) return new Set();
  try {
    const v: unknown = JSON.parse(raw);
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}
