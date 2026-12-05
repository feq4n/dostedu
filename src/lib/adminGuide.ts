import type { Role } from '@/types';

export interface GuideStep {
  id: string;
  title: string;
  summary: string;
  points: string[];
  to?: string;
  adminOnly?: boolean;
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'start',
    title: 'Panelə giriş və menyu',
    summary: 'Panelin necə qurulduğunu və bölmələr arasında necə keçid ediləcəyini öyrənin.',
    points: [
      'Aşağıdakı yuvarlaq düymələr əsas bölmələrdir. Qalan bölmələr üç nöqtəli “Menyu” düyməsinin içindədir.',
      'Yuxarıdakı yol xətti hansı bölmədə olduğunuzu göstərir. Loqo və “Sayta qayıt” sizi ictimai saytın ana səhifəsinə aparır.',
      'Rolunuz Admin və ya Redaktordur. Redaktor yalnız elan, material, tədbir və öz mesajları ilə işləyir. Digər bölmələr yalnız adminə açıqdır.',
      'Menyuda “Bələdçi” bölməsi həmişə qalır, istədiyiniz vaxt qayıdıb oxuya bilərsiniz.',
    ],
    to: '/admin',
  },
  {
    id: 'announcements',
    title: 'Elanlar',
    summary: 'Elan yaradın, qaralama kimi saxlayın və yayımlayın.',
    points: [
      'Elan əlavə edin, redaktə edin və ya silin. Qaralama elanlar yalnız paneldə görünür, ictimai saytda göstərilmir.',
      'Kateqoriyanı düzgün seçin: ümumi, tədris, imtahan, tələbə həyatı və ya təcrübə.',
      'Vacib elanlar ictimai səhifədə siyahının başında göstərilir, ona görə bu seçimi yalnız həqiqətən vacib olanlar üçün işlədin.',
      'Yayımladıqdan sonra elanın ictimai səhifədə düzgün göründüyünü yoxlayın.',
    ],
    to: '/admin/announcements',
  },
  {
    id: 'materials',
    title: 'Tədris materialları',
    summary: 'Fayl yükləyin və ya xarici keçid əlavə edin.',
    points: [
      'Faylı birbaşa yükləyə bilərsiniz: PDF, Word, PowerPoint, Excel, TXT və ZIP dəstəklənir. Video və ya xarici resurs üçün keçid əlavə edin.',
      'Hər materialın başlığını, fənnini və növünü düzgün yazın, tələbələr axtarışı bu məlumatlara görə edir.',
      'Köhnəlmiş və ya səhv yüklənmiş materialı silin ki, tələbələr yanlış fayl açmasın.',
    ],
    to: '/admin/materials',
  },
  {
    id: 'events',
    title: 'Tədbirlər',
    summary: 'Seminar, konfrans və digər tədbirləri planlaşdırın.',
    points: [
      'Tədbirin başlığını, kateqoriyasını, tarixini və yerini doldurun.',
      'Yalnız tarixi gələcəkdə olan tədbirlər “Yaxın tədbir” sayına düşür və ana səhifədə göstərilir.',
      'Tarix və ya yer dəyişdikdə tədbiri dərhal yeniləyin, çünki giriş etmiş tələbələr qeydiyyatdan keçə bilir.',
    ],
    to: '/admin/events',
  },
  {
    id: 'inbox',
    title: 'Mesajlarım',
    summary: 'İstifadəçilərin və qonaqların sizə göndərdiyi müraciətlərə cavab verin.',
    points: [
      'Əlaqə və əməkdaşlar səhifəsindən sizə ünvanlanan mesajlar burada görünür. Oxunmamış mesaj sayı menyuda göstərilir.',
      'Qonaqlar da giriş etmədən mesaj göndərə bilir, mesajda göndərənin adı və kolleci saxlanılır.',
      'Mesajı açdıqda göndərən oxunduğunu görür, cavab yazdıqda isə bildiriş alır.',
    ],
    to: '/admin/inbox',
  },
  {
    id: 'forms',
    title: 'Formlar',
    summary: 'Sorğu və qeydiyyat formları qurun, cavabları yükləyin.',
    points: [
      'Sualları özünüz qurursunuz.',
      'İstifadəçilər yalnız “Dərc olunub” statusunda olan formları görür. Qaralamanı hazır olana qədər dərc etməyin.',
      'Cavablara baxa və CSV kimi yükləyə bilərsiniz. Giriş etmiş istifadəçinin cavabında ad və e-poçt görünür, qonaq cavabları isə anonimdir.',
      'Formun paylaşım linki giriş tələb etmir.',
    ],
    to: '/admin/forms',
    adminOnly: true,
  },
  {
    id: 'team',
    title: 'Əməkdaşlar',
    summary: 'Koordinator, müəllim və əməkdaşların siyahısı.',
    points: [
      'Əməkdaşı əlavə edin, sıralayın, gizləyin və ya silin. Gizlədilmiş əməkdaş ictimai səhifədə görünmür.',
      'Əməkdaşlara mesaj göndərmə bu siyahıya bağlıdır, ona görə əlaqə məlumatları aktual olmalıdır.',
    ],
    to: '/admin/team',
    adminOnly: true,
  },
  {
    id: 'faq-footer',
    title: 'SSS və Footer',
    summary: 'Tez-tez verilən suallar və saytın alt hissəsi.',
    points: [
      'SSS bölməsində sual və cavabları əlavə edin. Sualların sırası ictimai səhifədə də belə görünür.',
      'Footer bölməsində saytın alt hissəsindəki keçidləri və mətnləri idarə edin.',
    ],
    to: '/admin/faq',
    adminOnly: true,
  },
  {
    id: 'appearance',
    title: 'Görünüş və tənzimləmələr',
    summary: 'Rənglər, mətnlər, menyu, ana səhifə və funksiyalar.',
    points: [
      'Dəyişikliklər saxlamazdan əvvəl bütün saytda canlı önizləmə kimi göstərilir. Səhifədən çıxdıqda və ya saxladıqda önizləmə söndürülür.',
      'Dəyişiklikləri yalnız “Saxla” düyməsi ilə tətbiq edin. Hər saxlama tarixçəyə yazılır.',
      'Bölmələr: Rənglər, Şrift və forma, Mətnlər, Menyu, Ana səhifə, Funksiyalar, Brend, SEO, Kateqoriya və zəng, Qeydiyyat, Bildirişlər, DostEdu AI, CSS və ehtiyat, Tarixçə.',
      'Tarixçədə köhnə versiyaya qayıda bilərsiniz. Seçmə bərpa ilə yalnız lazım olan bölmələri qaytarmaq olur.',
      'Önizləmə linki saxlanmamış qaralamanı 48 saat müddətinə başqasına göstərməyə imkan verir.',
      'Funksiyalar bölməsində texniki iş rejimini işə salsanız, admin və redaktordan başqa hamı növbə səhifəsi görür.',
    ],
    to: '/admin/appearance',
    adminOnly: true,
  },
  {
    id: 'pages',
    title: 'Əlavə səhifələr',
    summary: 'Kod yazmadan yeni səhifə yaradın.',
    points: [
      'Qəbul qaydaları, əlaqə qrafiki kimi səhifələri burada yaradın. Səhifə /p/ünvan şəklində açılır.',
      'Səhifəni menyuya əlavə etmək üçün Görünüş və tənzimləmələr, Menyu bölməsində /p/ünvan keçidini yazın.',
    ],
    to: '/admin/pages',
    adminOnly: true,
  },
  {
    id: 'site',
    title: 'Sayt parametrləri',
    summary: 'Saytın adı, əlaqə məlumatları və ana səhifə mətnləri.',
    points: [
      'Saytın adı, ana səhifə mətnləri, əlaqə məlumatları və footer mətni kodu dəyişmədən buradan yenilənir.',
      'Dəyişikliklər dərhal saytda görünür, ona görə saxlamazdan əvvəl yazını yoxlayın.',
    ],
    to: '/admin/site',
    adminOnly: true,
  },
  {
    id: 'users',
    title: 'İstifadəçilər və rollar',
    summary: 'Hesabları və rolları idarə edin.',
    points: [
      'Hər yeni hesab Tələbə rolu ilə açılır. Rolu yalnız admin dəyişə bilər.',
      'Admin rolunu yalnız tam etibar etdiyiniz şəxsə verin, çünki admin bütün sayta və istifadəçilərə çıxış əldə edir.',
      'Rol dəyişiklikləri hərəkət jurnalına yazılır.',
    ],
    to: '/admin/users',
    adminOnly: true,
  },
  {
    id: 'messages',
    title: 'Əlaqə mesajları',
    summary: 'Əlaqə formasından gələn mesajlar.',
    points: [
      'Əlaqə formasından gələn bütün mesajlar burada toplanır və oxunmamış sayı menyuda göstərilir.',
      'Bu bölmə yalnız adminə görünür. Əməkdaşa ünvanlanan mesajlar isə həmin əməkdaşın “Mesajlarım” bölməsinə düşür.',
    ],
    to: '/admin/messages',
    adminOnly: true,
  },
  {
    id: 'activity',
    title: 'Hərəkət jurnalı',
    summary: 'Kim, nə vaxt, nəyi dəyişib.',
    points: [
      'Jurnalda sayt tənzimləmələri və məzmun əməliyyatları (elan, material, tədbir, form, əməkdaş, əlavə səhifə, rol) ayrıca göstərilir.',
      'Sayt tənzimləmələrində hər dəyişikliyin fərqini və iki versiyanın müqayisəsini görə bilərsiniz.',
      'Məzmun jurnalını bazadakı tətiklər yazır, müştəri tərəfdən dəyişdirmək olmur. Son 5000 sətir saxlanılır.',
      'Nəsə səhv getdikdə əvvəlcə jurnala baxın, kimin nəyi dəyişdiyini oradan tapacaqsınız.',
    ],
    to: '/admin/activity',
    adminOnly: true,
  },
];

export const guideSteps = (role: Role): GuideStep[] => GUIDE_STEPS.filter((s) => !s.adminOnly || role === 'admin');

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
