import type { AnnouncementCategory, CollegeId, EventCategory, MaterialType, Role } from '@/types';
import { localizedList, localizedRecord } from '@/lib/ui18n';

/** Etiketlər AZ/KZ/EN dillərindədir və hər oxunuşda cari dilə görə seçilir (bax: `lib/ui18n.ts`). */
export const announcementCategories = localizedRecord<AnnouncementCategory>({
  az: { umumi: 'Ümumi', tedris: 'Tədris', imtahan: 'İmtahan', 'telebe-heyati': 'Tələbə həyatı', praktika: 'Təcrübə' },
  kk: { umumi: 'Жалпы', tedris: 'Оқу', imtahan: 'Емтихан', 'telebe-heyati': 'Студенттік өмір', praktika: 'Тәжірибе' },
  en: { umumi: 'General', tedris: 'Academic', imtahan: 'Exams', 'telebe-heyati': 'Student life', praktika: 'Internship' },
});
export const eventCategories = localizedRecord<EventCategory>({
  az: { seminar: 'Seminar', konfrans: 'Konfrans', goenullu: 'Könüllülük', 'tedris-xarici': 'Tədrisdənkənar', praktika: 'Təcrübə' },
  kk: { seminar: 'Семинар', konfrans: 'Конференция', goenullu: 'Еріктілік', 'tedris-xarici': 'Сабақтан тыс', praktika: 'Тәжірибе' },
  en: { seminar: 'Seminar', konfrans: 'Conference', goenullu: 'Volunteering', 'tedris-xarici': 'Extracurricular', praktika: 'Internship' },
});
export const materialTypes = localizedRecord<MaterialType>({
  az: { pdf: 'PDF', doc: 'Sənəd', ppt: 'Təqdimat', xls: 'Cədvəl', txt: 'Mətn', zip: 'Arxiv', video: 'Video', link: 'Keçid' },
  kk: { pdf: 'PDF', doc: 'Құжат', ppt: 'Презентация', xls: 'Кесте', txt: 'Мәтін', zip: 'Мұрағат', video: 'Бейне', link: 'Сілтеме' },
  en: { pdf: 'PDF', doc: 'Document', ppt: 'Presentation', xls: 'Spreadsheet', txt: 'Text', zip: 'Archive', video: 'Video', link: 'Link' },
});
export const roleLabels = localizedRecord<Role>({
  az: { student: 'Tələbə', teacher: 'Müəllim', staff: 'Əməkdaş', editor: 'Kollec koordinatoru', admin: 'Admin' },
  kk: { student: 'Студент', teacher: 'Оқытушы', staff: 'Қызметкер', editor: 'Колледж үйлестірушісі', admin: 'Әкімші' },
  en: { student: 'Student', teacher: 'Teacher', staff: 'Staff member', editor: 'College coordinator', admin: 'Admin' },
});
/** Qeydiyyatda özü seçə biləcəyi rollar; koordinator və admin rolunu yalnız admin verir. */
export const selfRoles = ['student', 'teacher', 'staff'] as const;
export const colleges = localizedRecord<CollegeId>({
  az: { az: 'Azərbaycan Dövlət Pedaqoji Kolleci', kz: 'J.K. Bukenov adına Qaraqanda kolleci' },
  kk: { az: 'Әзірбайжан мемлекеттік педагогикалық колледжі', kz: 'Ж.Қ. Бүкенов атындағы Қарағанды колледжі' },
  en: { az: 'Azerbaijan State Pedagogical College', kz: 'J.K. Bukenov Karaganda College' },
});
export const weekdays = localizedList({
  az: ['Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə', 'Bazar'],
  kk: ['Дүйсенбі', 'Сейсенбі', 'Сәрсенбі', 'Бейсенбі', 'Жұма', 'Сенбі', 'Жексенбі'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
});
export const weekdaysShort = localizedList({
  az: ['B.e.', 'Ç.a.', 'Çər.', 'C.a.', 'Cümə', 'Şən.', 'Baz.'],
  kk: ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
});

/** JS Date.getDay() (0 = Bazar) → bizim 1..7 (1 = Bazar ertəsi) */
export const jsDayToIso = (d: number) => (d === 0 ? 7 : d);
