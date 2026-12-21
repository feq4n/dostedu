import type { Lang } from '@/lib/lang';

export interface LegalSection { title: string; p?: string; items?: string[]; /** [əvvəl, sonra]: arada “Əlaqə” səhifəsinin keçidi qoyulur. */ contact?: readonly [string, string] }
export interface LegalDoc { title: string; seo: string; text: string; sections: LegalSection[] }

/**
 * Hüquqi mətnlər (ilkin variant). Qazax və ingilis tərcümələri hüquqşünas tərəfindən yoxlanmalıdır.
 */
export const LEGAL: Record<Lang, { draftNote: string; privacy: LegalDoc; rules: LegalDoc }> = {
  az: {
    draftNote: 'Bu mətn ilkin variantdır və hər iki kollecin təsdiqindən sonra yekunlaşacaq.',
    privacy: {
      title: 'Məxfilik siyasəti',
      seo: 'DostEdu platformasında şəxsi məlumatların necə toplanması, istifadəsi və qorunması.',
      text: 'Məlumatlarınızın necə toplandığı, istifadə olunduğu və hüquqlarınız.',
      sections: [
        { title: 'Hansı məlumatlar toplanır', items: ['Qeydiyyat məlumatları: ad, soyad, e-poçt, kollec, rol (tələbə, müəllim, əməkdaş) və maraq dairəsi.', 'Platformadakı fəaliyyət: tədbir və müsabiqə qeydiyyatları, layihə təqdimləri və komanda üzvlükləri, aldığınız sertifikatlar, saxladığınız materiallar.', 'Göndərdiyiniz mesajlar və formalara verdiyiniz cavablar.'] },
        { title: 'Məlumatlardan nə üçün istifadə olunur', p: 'Yalnız platformanın işləməsi üçün: hesabınızı idarə etmək, tədbir və layihələri təşkil etmək, sertifikat vermək, sizə uyğun tədbir və layihələri göstərmək və iştirak statistikasını (ümumi say şəklində) hazırlamaq.' },
        { title: 'Kim nəyi görür', items: ['İştirakçılar siyahısında adınız, kolleciniz, rolunuz və maraqlarınız yalnız siz razılıq verdikdə və yalnız daxil olmuş istifadəçilərə görünür. E-poçtunuz göstərilmir.', 'Nailiyyətlər səhifəsində adınız yalnız siz razılıq verdikdə göstərilir.', 'Layihə komandalarında adınız, kolleciniz və rolunuz daxil olmuş istifadəçilərə görünür.', 'Tədbir qeydiyyatı siyahısını (e-poçt daxil) yalnız kollec koordinatorları və administratorlar görür.', 'Dostluq istəyi göndərdiyiniz və ya qəbul etdiyiniz şəxs adınızı, kolleciniz və rolunuzu görür.', 'Dostlarınızla yazışmalar yalnız sizə və dostunuza görünür. Mesajı şikayət etsəniz, həmin mesajın mətni moderatorlara (koordinatorlara və administratorlara) göstərilir. Mesajlar platformanın bazasında şifrələnməmiş saxlanır.', 'Razılığınızı istənilən vaxt kabinetdəki İştirakçılar səhifəsindən geri götürə bilərsiniz.'] },
        { title: 'Məlumatların saxlanması', p: 'Məlumatlar Supabase xidmətində saxlanır. Məlumatların saxlandığı ölkə və saxlama müddəti kolleclərin razılaşdırdığı qaydaya uyğun burada dəqiqləşdiriləcək.' },
        { title: 'Hüquqlarınız', items: ['Məlumatlarınıza baxmaq və düzəliş etmək (profil səhifəsində özünüz də edə bilərsiniz).', 'Hesabınızın və məlumatlarınızın silinməsini tələb etmək.', 'Verdiyiniz razılığı geri götürmək.', 'Məlumatlarınızın istifadəsi ilə bağlı etiraz etmək və ya şikayət vermək.'], contact: ['Silmə və digər müraciətlər üçün ', ' səhifəsindən yazın.'] },
        { title: 'İdarəetmə', p: 'DostEdu-nun müəllifi və idarəedicisi hər iki kollecdir: Azərbaycan Dövlət Pedaqoji Kolleci və J.K. Bukenov adına Qaraqanda kolleci.' },
      ],
    },
    rules: {
      title: 'Kontent qaydaları',
      seo: 'DostEdu platformasında davranış və kontent qaydaları.',
      text: 'Platforma hər kəs üçün hörmətli və təhlükəsiz məkan olmalıdır.',
      sections: [
        { title: 'Gözlənilən davranış', items: ['Digər iştirakçılara, iki ölkənin mədəniyyətinə və dəyərlərinə hörmət edin.', 'Yalnız özünüzə aid və ya paylaşmağa icazəniz olan məzmun yerləşdirin.', 'Başqasının şəxsi məlumatını onun razılığı olmadan paylaşmayın.'] },
        { title: 'Qadağan olunanlar', items: ['Təhqir, hədə, təzyiq, ayrı-seçkilik və nifrət çağırışı.', 'Yalan məlumat, saxta sertifikat və başqasının adından çıxış.', 'Müəllif hüquqlarını pozan materiallar.', 'Spam, reklam və platformanın işinə zərər verən hərəkətlər.'] },
        { title: 'Nəzarət', p: 'Kontentə nəzarəti kollec koordinatorları və administratorlar həyata keçirir. Qaydaları pozan məzmun silinə, hesab isə məhdudlaşdırıla bilər.' },
        { title: 'Şikayət', contact: ['Qayda pozuntusu görsəniz, ', ' səhifəsi vasitəsilə bildirin.'] },
      ],
    },
  },
  kk: {
    draftNote: 'Бұл мәтін алдын ала нұсқа және екі колледж бекіткеннен кейін түпкілікті болады.',
    privacy: {
      title: 'Құпиялылық саясаты',
      seo: 'DostEdu платформасында жеке деректердің қалай жиналатыны, пайдаланылатыны және қорғалатыны.',
      text: 'Деректеріңіздің қалай жиналатыны, пайдаланылатыны және құқықтарыңыз.',
      sections: [
        { title: 'Қандай деректер жиналады', items: ['Тіркеу деректері: аты, тегі, электрондық пошта, колледж, рөл (студент, оқытушы, қызметкер) және қызығушылық саласы.', 'Платформадағы әрекеттер: іс-шара мен байқауға тіркелулер, жоба тапсырмалары және команда мүшеліктері, алған сертификаттарыңыз, сақтаған материалдарыңыз.', 'Жіберген хабарламаларыңыз және формаларға берген жауаптарыңыз.'] },
        { title: 'Деректер не үшін пайдаланылады', p: 'Тек платформаның жұмыс істеуі үшін: тіркелгіңізді басқару, іс-шаралар мен жобаларды ұйымдастыру, сертификат беру, сізге сәйкес іс-шаралар мен жобаларды көрсету және қатысу статистикасын (жалпы сан түрінде) дайындау.' },
        { title: 'Кім нені көреді', items: ['Қатысушылар тізімінде атыңыз, колледжіңіз, рөліңіз және қызығушылықтарыңыз тек сіз келісім бергенде және тек кірген пайдаланушыларға көрінеді. Электрондық поштаңыз көрсетілмейді.', 'Жетістіктер бетінде атыңыз тек сіз келісім бергенде көрсетіледі.', 'Жоба командаларында атыңыз, колледжіңіз және рөліңіз кірген пайдаланушыларға көрінеді.', 'Іс-шараға тіркелу тізімін (электрондық поштаны қоса) тек колледж үйлестірушілері мен әкімшілер көреді.', 'Достық сұрауын жіберген немесе қабылдаған адам атыңызды, колледжіңізді және рөліңізді көреді.', 'Достарыңызбен хат алмасу тек сізге және досыңызға көрінеді. Хабарламаға шағымдансаңыз, сол хабарламаның мәтіні модераторларға (үйлестірушілер мен әкімшілерге) көрсетіледі. Хабарламалар платформа дерекқорында шифрланбай сақталады.', 'Келісіміңізді кез келген уақытта кабинеттегі «Қатысушылар» бетінен қайтарып ала аласыз.'] },
        { title: 'Деректерді сақтау', p: 'Деректер Supabase қызметінде сақталады. Деректер сақталатын ел мен сақтау мерзімі колледждер келіскен тәртіпке сәйкес осы жерде нақтыланады.' },
        { title: 'Құқықтарыңыз', items: ['Деректеріңізбен танысу және оларды түзету (профиль бетінде өзіңіз де жасай аласыз).', 'Тіркелгіңіз бен деректеріңізді жоюды талап ету.', 'Берген келісіміңізді қайтарып алу.', 'Деректеріңізді пайдалануға қарсылық білдіру немесе шағым беру.'], contact: ['Жою және басқа да өтініштер үшін ', ' бетінен жазыңыз.'] },
        { title: 'Басқару', p: 'DostEdu-дың авторы және басқарушысы — екі колледж: Әзірбайжан мемлекеттік педагогикалық колледжі және Ж.Қ. Бүкенов атындағы Қарағанды колледжі.' },
      ],
    },
    rules: {
      title: 'Контент ережелері',
      seo: 'DostEdu платформасындағы мінез-құлық және контент ережелері.',
      text: 'Платформа әрбір адам үшін сыйлы және қауіпсіз орта болуы керек.',
      sections: [
        { title: 'Күтілетін мінез-құлық', items: ['Басқа қатысушыларға, екі елдің мәдениеті мен құндылықтарына құрмет көрсетіңіз.', 'Тек өзіңізге тиесілі немесе бөлісуге рұқсатыңыз бар мазмұнды орналастырыңыз.', 'Басқа адамның жеке деректерін оның келісімінсіз бөліспеңіз.'] },
        { title: 'Тыйым салынатындар', items: ['Қорлау, қорқыту, қысым жасау, кемсіту және өшпенділікке шақыру.', 'Жалған ақпарат, жалған сертификат және басқа адамның атынан сөйлеу.', 'Авторлық құқықты бұзатын материалдар.', 'Спам, жарнама және платформаның жұмысына зиян келтіретін әрекеттер.'] },
        { title: 'Бақылау', p: 'Контентті бақылауды колледж үйлестірушілері мен әкімшілер жүзеге асырады. Ережелерді бұзатын мазмұн жойылуы, ал тіркелгі шектелуі мүмкін.' },
        { title: 'Шағым', contact: ['Ереже бұзушылықты көрсеңіз, ', ' беті арқылы хабарлаңыз.'] },
      ],
    },
  },
  en: {
    draftNote: 'This text is a draft and will be finalized once both colleges approve it.',
    privacy: {
      title: 'Privacy policy',
      seo: 'How personal data is collected, used and protected on the DostEdu platform.',
      text: 'How your data is collected and used, and what your rights are.',
      sections: [
        { title: 'What data is collected', items: ['Registration details: first name, last name, email, college, role (student, teacher, staff member) and area of interest.', 'Activity on the platform: event and competition registrations, project submissions and team memberships, the certificates you receive, and the materials you save.', 'The messages you send and your answers to forms.'] },
        { title: 'What the data is used for', p: 'Only to run the platform: to manage your account, organize events and projects, issue certificates, show you relevant events and projects, and prepare participation statistics (as overall totals).' },
        { title: 'Who sees what', items: ['In the participants list, your name, college, role and interests are visible only if you consent, and only to logged-in users. Your email is not shown.', 'On the Achievements page, your name is shown only if you consent.', 'In project teams, your name, college and role are visible to logged-in users.', 'The event registration list (including email) is visible only to college coordinators and administrators.', 'A person you send a friend request to, or whose request you accept, can see your name, college and role.', 'Conversations with your friends are visible only to you and your friend. If you report a message, its text is shown to moderators (coordinators and administrators). Messages are stored unencrypted in the platform database.', 'You can withdraw your consent at any time on the Participants page in your dashboard.'] },
        { title: 'Data storage', p: 'Data is stored on the Supabase service. The country where data is stored and the retention period will be specified here in line with what the colleges agree.' },
        { title: 'Your rights', items: ['To view and correct your data (you can also do this yourself on the profile page).', 'To request deletion of your account and data.', 'To withdraw the consent you have given.', 'To object to how your data is used or to file a complaint.'], contact: ['For deletion and other requests, write via the ', ' page.'] },
        { title: 'Administration', p: 'DostEdu is authored and administered by both colleges: Azerbaijan State Pedagogical College and J.K. Bukenov Karaganda College.' },
      ],
    },
    rules: {
      title: 'Content rules',
      seo: 'Conduct and content rules on the DostEdu platform.',
      text: 'The platform should be a respectful and safe place for everyone.',
      sections: [
        { title: 'Expected conduct', items: ['Respect other participants and the culture and values of both countries.', 'Post only content that is your own or that you are allowed to share.', 'Do not share personal data of others without their consent.'] },
        { title: 'Prohibited', items: ['Insults, threats, pressure, discrimination and incitement to hatred.', 'False information, fake certificates and impersonation.', 'Materials that infringe copyright.', 'Spam, advertising and actions that harm the platform.'] },
        { title: 'Moderation', p: 'Content is moderated by college coordinators and administrators. Content that breaks the rules may be removed and accounts may be restricted.' },
        { title: 'Reporting', contact: ['If you see a rule violation, report it via the ', ' page.'] },
      ],
    },
  },
};
