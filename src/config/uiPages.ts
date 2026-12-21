import type { Tri } from '@/config/uiStrings';

/** Materiallar, canlı görüşlər, əlaqə, mədəniyyət, nailiyyətlər, layihələr və əməkdaşlar səhifələri: [az, kk, en]. */
export const UI_PAGES = {
  // Materiallar
  'mat.title': ['Tədris materialları', 'Оқу материалдары', 'Learning materials'],
  'mat.seo': ['Fənlər üzrə mühazirə konspektləri, təqdimatlar və digər tədris materialları.', 'Пәндер бойынша дәріс конспектілері, презентациялар және басқа да оқу материалдары.', 'Lecture notes, presentations and other learning materials by subject.'],
  'mat.searchPlaceholder': ['Ad, fənn və ya müəllif', 'Атауы, пәні немесе авторы', 'Name, subject or author'],
  'mat.subject': ['Fənn', 'Пән', 'Subject'],
  'mat.allSubjects': ['Bütün fənlər', 'Барлық пәндер', 'All subjects'],
  'mat.type': ['Növ', 'Түрі', 'Type'],
  'mat.noMatch': ['Uyğun material tapılmadı', 'Сәйкес материал табылмады', 'No matching materials'],
  'mat.noMatchText': ['Axtarışı və ya filtrləri dəyişin.', 'Іздеуді немесе сүзгілерді өзгертіңіз.', 'Change the search or filters.'],
  'mat.empty': ['Material hələ əlavə olunmayıb', 'Материал әлі қосылмаған', 'No materials have been added yet'],
  'mat.emptyText': ['Materiallar əlavə olunduqda burada görünəcək.', 'Материалдар қосылған кезде осында көрінеді.', 'Materials will appear here once they are added.'],
  'mat.loginLink': ['Daxil olun', 'Кіріңіз', 'Log in'],
  'mat.loginHintRest': [' — materialları yadda saxlamaq üçün.', ' — материалдарды сақтап қою үшін.', ' to save materials.'],
  'mat.single': ['Material', 'Материал', 'Material'],
  'mat.all': ['Bütün materiallar', 'Барлық материалдар', 'All materials'],
  'mat.notFound': ['Material tapılmadı', 'Материал табылмады', 'Material not found'],
  'mat.back': ['Materiallara qayıt', 'Материалдарға оралу', 'Back to materials'],
  'mat.author': ['Müəllif', 'Автор', 'Author'],
  'mat.added': ['Əlavə olunub', 'Қосылған күні', 'Added'],
  'mat.file': ['Fayl', 'Файл', 'File'],
  'mat.download': ['Faylı endir', 'Файлды жүктеу', 'Download file'],
  'mat.open': ['Materialı aç', 'Материалды ашу', 'Open material'],
  'mat.fileUnavailable': ['Fayl əlçatan deyil', 'Файл қолжетімсіз', 'File unavailable'],
  'mat.unsafeLink': ['Keçid təhlükəsiz deyil', 'Сілтеме қауіпсіз емес', 'The link is not safe'],
  'mat.unsave': ['Saxlanılanlardan çıxar', 'Сақталғандардан алып тастау', 'Remove from saved'],
  'mat.save': ['Yadda saxla', 'Сақтап қою', 'Save'],
  'mat.loginToSave': ['Yadda saxlamaq üçün daxil ol', 'Сақтап қою үшін кіру', 'Log in to save'],
  'mat.noteInternal': ['Fayl saytın öz anbarından endirilir.', 'Файл сайттың өз қоймасынан жүктеледі.', 'The file is downloaded from the platform itself.'],
  'mat.noteExternal': ['Material xarici ünvanda açılır. Yalnız https:// ilə başlayan keçidlər göstərilir.', 'Материал сыртқы мекенжайда ашылады. Тек https:// деп басталатын сілтемелер көрсетіледі.', 'The material opens at an external address. Only links starting with https:// are shown.'],

  // Canlı görüşlər
  'meet.title': ['Canlı görüşlər', 'Тікелей кездесулер', 'Live meetings'],
  'meet.seo': ['İki kollecin tələbə və müəllimlərinin onlayn görüşləri.', 'Екі колледж студенттері мен оқытушыларының онлайн кездесулері.', 'Online meetings of students and teachers of the two colleges.'],
  'meet.text': ['İki kollecin iştirakçılarının onlayn görüşləri. Qoşulma linki yalnız daxil olmuş istifadəçilərə göstərilir.', 'Екі колледж қатысушыларының онлайн кездесулері. Қосылу сілтемесі тек кірген пайдаланушыларға көрсетіледі.', 'Online meetings of participants from both colleges. The join link is shown only to logged-in users.'],
  'meet.ended': ['Bitib', 'Аяқталды', 'Ended'],
  'meet.live': ['İndi canlı', 'Қазір тікелей эфирде', 'Live now'],
  'meet.soon': ['Tezliklə', 'Жақында', 'Coming soon'],
  'meet.loadFail': ['Görüşləri yükləmək alınmadı', 'Кездесулерді жүктеу мүмкін болмады', 'Could not load meetings'],
  'meet.join': ['Görüşə qoşul', 'Кездесуге қосылу', 'Join the meeting'],
  'meet.loginToJoin': ['Qoşulmaq üçün daxil olun', 'Қосылу үшін кіріңіз', 'Log in to join'],
  'meet.none': ['Yaxın görüş yoxdur', 'Жақын кездесу жоқ', 'No upcoming meetings'],
  'meet.noneText': ['Planlaşdırılan canlı görüşlər burada görünəcək.', 'Жоспарланған тікелей кездесулер осында көрінеді.', 'Scheduled live meetings will appear here.'],

  // Əlaqə
  'contact.seo': ['DostEdu komandasının rəsmi əlaqə məlumatları və əməkdaşa mesaj göndərmə.', 'DostEdu командасының ресми байланыс деректері және қызметкерге хабарлама жіберу.', 'Official contact details of the DostEdu team and a form to message a staff member.'],
  'contact.noInfo': ['Rəsmi əlaqə məlumatları hələ əlavə edilməyib.', 'Ресми байланыс деректері әлі қосылмаған.', 'Official contact details have not been added yet.'],
  'contact.noRecipients': ['Mesaj göndərmək üçün hazırda əməkdaş əlavə olunmayıb.', 'Хабарлама жіберу үшін қазір қызметкер қосылмаған.', 'There are currently no staff members to send a message to.'],

  // Mədəniyyət və dostluq
  'culture.title': ['Mədəniyyət və dostluq', 'Мәдениет және достық', 'Culture and friendship'],
  'culture.text': ['Azərbaycan və Qazaxıstanın milli-mədəni dəyərləri, adət-ənənələri və tələbə həyatı.', 'Әзірбайжан мен Қазақстанның ұлттық-мәдени құндылықтары, салт-дәстүрлері және студенттік өмір.', 'National and cultural values, traditions and student life of Azerbaijan and Kazakhstan.'],
  'culture.sections': ['Bölmələr', 'Бөлімдер', 'Sections'],
  'culture.values': ['Milli dəyərlər', 'Ұлттық құндылықтар', 'National values'],
  'culture.traditions': ['Adət-ənənələr', 'Салт-дәстүрлер', 'Customs and traditions'],
  'culture.studentLife': ['Tələbə həyatı', 'Студенттік өмір', 'Student life'],
  'culture.empty': ['Hələ yazı yoxdur', 'Жазба әлі жоқ', 'No posts yet'],
  'culture.emptyText': ['Mədəniyyət və dostluq yazıları burada görünəcək.', 'Мәдениет және достық жазбалары осында көрінеді.', 'Culture and friendship posts will appear here.'],

  // Nailiyyətlər
  'ach.title': ['Nailiyyətlər', 'Жетістіктер', 'Achievements'],
  'ach.text': ['Müsabiqə nəticələri və iştirakçıların nailiyyətləri.', 'Байқау нәтижелері мен қатысушылардың жетістіктері.', 'Competition results and achievements of participants.'],
  'ach.loadFail': ['Nailiyyətləri yükləmək alınmadı', 'Жетістіктерді жүктеу мүмкін болмады', 'Could not load achievements'],
  'ach.hiddenParticipants': ['+ {n} iştirakçı (adı göstərilmir)', '+ {n} қатысушы (аты көрсетілмейді)', '+ {n} participants (names not shown)'],
  'ach.empty': ['Hələ nailiyyət yoxdur', 'Жетістік әлі жоқ', 'No achievements yet'],
  'ach.emptyText': ['Müsabiqə nəticələri burada görünəcək.', 'Байқау нәтижелері осында көрінеді.', 'Competition results will appear here.'],

  // Layihələr və müsabiqələr
  'proj.title': ['Layihələr və müsabiqələr', 'Жобалар мен байқаулар', 'Projects and competitions'],
  'proj.text': ['İki kollecin birgə layihələri və müsabiqələri.', 'Екі колледждің бірлескен жобалары мен байқаулары.', 'Joint projects and competitions of the two colleges.'],
  'proj.competition': ['Müsabiqə', 'Байқау', 'Competition'],
  'proj.project': ['Layihə', 'Жоба', 'Project'],
  'proj.result': ['Nəticə:', 'Нәтиже:', 'Result:'],
  'proj.deadline': ['Son tarix: {d}', 'Соңғы мерзімі: {d}', 'Deadline: {d}'],
  'proj.empty': ['Hələ layihə yoxdur', 'Жоба әлі жоқ', 'No projects yet'],
  'proj.emptyText': ['Yeni layihə və müsabiqələr burada görünəcək.', 'Жаңа жобалар мен байқаулар осында көрінеді.', 'New projects and competitions will appear here.'],

  // Əməkdaşlar
  'staff.seo': ['Hər iki kollecin koordinatorları, müəllimləri və əməkdaşları.', 'Екі колледждің үйлестірушілері, оқытушылары және қызметкерлері.', 'Coordinators, teachers and staff of both colleges.'],
  'staff.empty': ['Əməkdaş məlumatları hələ əlavə olunmayıb', 'Қызметкерлер туралы деректер әлі қосылмаған', 'Staff details have not been added yet'],
  'staff.emptyText': ['Məlumatlar əlavə olunduqda burada görünəcək.', 'Деректер қосылған кезде осында көрінеді.', 'Details will appear here once they are added.'],
} as const satisfies Record<string, Tri>;
