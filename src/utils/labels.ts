import type { AnnouncementCategory, CollegeId, EventCategory, MaterialType, Role } from '@/types';

export const announcementCategories: Record<AnnouncementCategory, string> = {
  umumi: 'Ümumi',
  tedris: 'Tədris',
  imtahan: 'İmtahan',
  'telebe-heyati': 'Tələbə həyatı',
  praktika: 'Təcrübə',
};
export const eventCategories: Record<EventCategory, string> = {
  seminar: 'Seminar',
  konfrans: 'Konfrans',
  goenullu: 'Könüllülük',
  'tedris-xarici': 'Tədrisdənkənar',
  praktika: 'Təcrübə',
};
export const materialTypes: Record<MaterialType, string> = {
  pdf: 'PDF',
  doc: 'Sənəd',
  ppt: 'Təqdimat',
  xls: 'Cədvəl',
  txt: 'Mətn',
  zip: 'Arxiv',
  video: 'Video',
  link: 'Keçid',
};
export const roleLabels: Record<Role, string> = {
  student: 'Tələbə',
  teacher: 'Müəllim',
  staff: 'Əməkdaş',
  editor: 'Kollec koordinatoru',
  admin: 'Admin',
};
/** Qeydiyyatda özü seçə biləcəyi rollar; koordinator və admin rolunu yalnız admin verir. */
export const selfRoles = ['student', 'teacher', 'staff'] as const;
export const colleges: Record<CollegeId, string> = {
  az: 'Azərbaycan Dövlət Pedaqoji Kolleci',
  kz: 'J.K. Bukenov adına Qaraqanda kolleci',
};
export const weekdays = ['Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə', 'Bazar'];
export const weekdaysShort = ['B.e.', 'Ç.a.', 'Çər.', 'C.a.', 'Cümə', 'Şən.', 'Baz.'];

/** JS Date.getDay() (0 = Bazar) → bizim 1..7 (1 = Bazar ertəsi) */
export const jsDayToIso = (d: number) => (d === 0 ? 7 : d);
