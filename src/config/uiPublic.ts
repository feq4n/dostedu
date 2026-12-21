import type { Tri } from '@/config/uiStrings';

/** İctimai səhifələrin mətnləri: [az, kk, en]. */
export const UI_PUBLIC = {
  // Ümumi
  'common.all': ['Hamısı', 'Барлығы', 'All'],
  'common.search': ['Axtarış', 'Іздеу', 'Search'],
  'common.category': ['Kateqoriya', 'Санат', 'Category'],
  'common.sort': ['Sıralama', 'Сұрыптау', 'Sort by'],
  'common.newest': ['Əvvəlcə yenilər', 'Алдымен жаңалары', 'Newest first'],
  'common.oldest': ['Əvvəlcə köhnələr', 'Алдымен ескілері', 'Oldest first'],

  // Elanlar
  'ann.title': ['Elanlar', 'Хабарландырулар', 'Announcements'],
  'ann.seo': ['DostEdu elanları: tədris, imtahan, təcrübə və tələbə həyatı.', 'DostEdu хабарландырулары: оқу, емтихан, тәжірибе және студенттік өмір.', 'DostEdu announcements: academics, exams, internships and student life.'],
  'ann.searchPlaceholder': ['Başlıq və ya mətn üzrə', 'Тақырып немесе мәтін бойынша', 'By title or text'],
  'ann.noMatch': ['Uyğun elan tapılmadı', 'Сәйкес хабарландыру табылмады', 'No matching announcements'],
  'ann.noMatchText': ['Axtarış sözünü və ya kateqoriyanı dəyişin.', 'Іздеу сөзін немесе санатты өзгертіңіз.', 'Change the search term or category.'],
  'ann.empty': ['Hələ elan yoxdur', 'Хабарландыру әлі жоқ', 'No announcements yet'],
  'ann.emptyText': ['Yeni elanlar yayımlandıqda burada görünəcək.', 'Жаңа хабарландырулар жарияланған кезде осында көрінеді.', 'New announcements will appear here once they are published.'],
  'ann.single': ['Elan', 'Хабарландыру', 'Announcement'],
  'ann.all': ['Bütün elanlar', 'Барлық хабарландырулар', 'All announcements'],
  'ann.notFound': ['Elan tapılmadı', 'Хабарландыру табылмады', 'Announcement not found'],
  'ann.notFoundText': ['Elan silinmiş və ya gizlədilmiş ola bilər.', 'Хабарландыру жойылған немесе жасырылған болуы мүмкін.', 'The announcement may have been deleted or hidden.'],
  'ann.back': ['Elanlara qayıt', 'Хабарландыруларға оралу', 'Back to announcements'],
  'ann.important': ['Vacib', 'Маңызды', 'Important'],

  // Tədbirlər
  'ev.title': ['Tədbirlər', 'Іс-шаралар', 'Events'],
  'ev.seo': ['DostEdu seminar, konfrans və könüllülük tədbirləri.', 'DostEdu семинарлары, конференциялары және еріктілік іс-шаралары.', 'DostEdu seminars, conferences and volunteering events.'],
  'ev.noneUpcoming': ['Yaxın tədbir yoxdur', 'Жақын іс-шара жоқ', 'No upcoming events'],
  'ev.noneUpcomingText': ['Yeni tədbir əlavə olunduqda burada görünəcək.', 'Жаңа іс-шара қосылған кезде осында көрінеді.', 'New events will appear here once they are added.'],
  'ev.hidePast': ['Keçmiş tədbirləri gizlət', 'Өткен іс-шараларды жасыру', 'Hide past events'],
  'ev.showPast': ['Keçmiş tədbirlər ({n})', 'Өткен іс-шаралар ({n})', 'Past events ({n})'],
  'ev.single': ['Tədbir', 'Іс-шара', 'Event'],
  'ev.cancelledToast': ['Qeydiyyat ləğv edildi', 'Тіркелу жойылды', 'Registration cancelled'],
  'ev.registeredToast': ['Tədbirə qeydiyyatdan keçdiniz', 'Іс-шараға тіркелдіңіз', 'You have registered for the event'],
  'ev.all': ['Bütün tədbirlər', 'Барлық іс-шаралар', 'All events'],
  'ev.notFound': ['Tədbir tapılmadı', 'Іс-шара табылмады', 'Event not found'],
  'ev.back': ['Tədbirlərə qayıt', 'Іс-шараларға оралу', 'Back to events'],
  'ev.ended': ['Bu tədbir başa çatıb', 'Бұл іс-шара аяқталды', 'This event has ended'],
  'ev.noReg': ['Bu tədbir üçün qeydiyyat tələb olunmur', 'Бұл іс-шара үшін тіркелу қажет емес', 'Registration is not required for this event'],
  'ev.loginToReg': ['Qeydiyyat üçün daxil ol', 'Тіркелу үшін кіру', 'Log in to register'],
  'ev.cancelReg': ['Qeydiyyatı ləğv et', 'Тіркелуді жою', 'Cancel registration'],
  'ev.register': ['Tədbirə qeydiyyatdan keç', 'Іс-шараға тіркелу', 'Register for the event'],
} as const satisfies Record<string, Tri>;
