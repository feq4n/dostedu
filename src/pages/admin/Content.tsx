import { L, useLang } from '@/lib/lang';
import { Check, Star } from 'lucide-react';
import { announcementsApi, eventsApi } from '@/services/content';
import { materialsAdminApi } from '@/services/materialsAdmin';
import { formatBytes, MATERIAL_ACCEPT, MATERIAL_FORMATS_LABEL } from '@/utils/upload';
import { CrudPage, type FieldDef } from '@/components/admin/CrudPage';
import { Badge } from '@/components/ui';
import { materialTypes } from '@/utils/labels';
import { useCategoryMaps } from '@/hooks/useCategoryMaps';
import { formatDate, formatDateTime, isSafeHttpsUrl } from '@/utils/format';
import { useSeo } from '@/hooks/useSeo';
import type { Announcement, EventItem, Material } from '@/types';

const opts = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));

export function AdminAnnouncements() {
  useLang();
  const cats = useCategoryMaps();
  useSeo(L('Elanlar (admin)', 'Хабарландырулар (admin)', 'Announcements (admin)'), undefined, { noindex: true });
  const fields: FieldDef[] = [
    { name: 'title', label: L('Başlıq', 'Тақырып', 'Title'), type: 'text', required: true, min: 3, max: 160 },
    { name: 'summary', label: L('Qısa xülasə', 'Қысқаша мазмұны', 'Short summary'), type: 'text', required: true, max: 240, hint: L('Siyahıda göstərilir', 'Тізімде көрсетіледі', 'Shown in the list') },
    { name: 'body', label: L('Mətn', 'Мәтін', 'Text'), type: 'textarea', required: true, max: 8000, hint: L('Abzaslar arasında boş sətir buraxın', 'Абзацтар арасында бос жол қалдырыңыз', 'Leave a blank line between paragraphs') },
    { name: 'category', label: L('Kateqoriya', 'Санат', 'Category'), type: 'select', options: opts(cats.announcements), default: 'umumi' },
    { name: 'important', label: L('Vacib elan kimi fərqləndir', 'Маңызды хабарландыру ретінде белгілеу', 'Mark as important'), type: 'checkbox' },
    { name: 'published', label: L('Dərc olunub (saytda görünür)', 'Жарияланған (сайтта көрінеді)', 'Published (visible on the site)'), type: 'checkbox', default: true },
  ];
  return <CrudPage<Announcement> title={L('Elanlar', 'Хабарландырулар', 'Announcements')} text={L('Elan əlavə edin, redaktə edin və ya silin.', 'Хабарландыру қосыңыз, өңдеңіз немесе жойыңыз.', 'Add, edit or delete announcements.')} singular={L('Elan', 'Хабарландыру', 'Announcement')} api={announcementsApi} translate={['title', 'summary', 'body']} fields={fields} includeDrafts
    searchKeys={['title', 'summary']} filter={{ label: L('Kateqoriya', 'Санат', 'Category'), key: 'category', options: opts(cats.announcements) }}
    columns={[
      { header: L('Başlıq', 'Тақырып', 'Title'), cell: (r) => <span className="flex items-center gap-1.5 font-semibold">{r.important && <Star className="size-4 text-accent" aria-label={L('Vacib', 'Маңызды', 'Important')} />}{r.title}</span> },
      { header: L('Kateqoriya', 'Санат', 'Category'), cell: (r) => <Badge tone={cats.announcementTone(r.category)}>{cats.announcements[r.category]}</Badge> },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => r.published ? <Badge tone="success"><Check className="size-3" aria-hidden />{L('Dərc olunub', 'Жарияланған', 'Published')}</Badge> : <Badge>{L('Qaralama', 'Жоба нұсқасы', 'Draft')}</Badge> },
      { header: L('Tarix', 'Күні', 'Date'), cell: (r) => formatDate(r.createdAt) },
    ]} />;
}

export function AdminMaterials() {
  useLang();
  useSeo(L('Materiallar (admin)', 'Материалдар (admin)', 'Materials (admin)'), undefined, { noindex: true });
  const fields: FieldDef[] = [
    { name: 'title', label: L('Ad', 'Атауы', 'Name'), type: 'text', required: true, min: 3, max: 160 },
    { name: 'subject', label: L('Fənn', 'Пән', 'Subject'), type: 'text', required: true, min: 2, max: 120 },
    { name: 'author', label: L('Müəllif', 'Авторы', 'Author'), type: 'text', required: true, max: 120, blank: true },
    { name: 'file', label: L('Fayl yüklə', 'Файл жүктеу', 'Upload file'), type: 'file', accept: MATERIAL_ACCEPT, hint: L(`${MATERIAL_FORMATS_LABEL}; ən çox 25 MB. Redaktə zamanı yeni fayl seçsəniz köhnəsi əvəz olunur.`, `${MATERIAL_FORMATS_LABEL}; ең көбі 25 МБ. Жаңа файл ескісін ауыстырады.`, `${MATERIAL_FORMATS_LABEL}; up to 25 MB. A new file replaces the old one.`) },
    { name: 'url', label: L('Və ya xarici keçid', 'Немесе сыртқы сілтеме', 'Or an external link'), type: 'url', max: 1000, nullable: true, hint: L('Fayl yükləmirsinizsə: yalnız https:// ilə başlayan keçid (məs. Google Drive). Fayl və keçid birlikdə olmaz.', 'Файл жүктемесеңіз: тек https:// деп басталатын сілтеме (мыс. Google Drive). Файл мен сілтеме бірге болмайды.', 'If not uploading a file: only an https:// link (e.g. Google Drive). Not both.') },
    { name: 'fileType', label: L('Növ (yalnız keçid üçün)', 'Түрі (тек сілтеме үшін)', 'Type (links only)'), type: 'select', options: opts(materialTypes), default: 'link' },
    { name: 'description', label: L('Təsvir', 'Сипаттама', 'Description'), type: 'textarea', max: 1500, blank: true },
  ];
  return <CrudPage<Material> title={L('Tədris materialları', 'Оқу материалдары', 'Study materials')} text={L('Faylı birbaşa yükləyin (PDF, Word, PowerPoint, Excel, TXT, ZIP) və ya xarici keçid əlavə edin.', 'Файлды тікелей жүктеңіз (PDF, Word, PowerPoint, Excel, TXT, ZIP) немесе сыртқы сілтеме қосыңыз.', 'Upload a file (PDF, Word, PowerPoint, Excel, TXT, ZIP) or add an external link.')} singular={L('Material', 'Материал', 'Material')} api={materialsAdminApi} translate={['title', 'subject', 'description']} fields={fields}
    searchKeys={['title', 'subject', 'author', 'fileName']} filter={{ label: L('Növ', 'Түрі', 'Type'), key: 'fileType', options: opts(materialTypes) }}
    validate={(v, rec) => {
      const hasFile = v.file instanceof File;
      const hasUrl = Boolean(v.url);
      if (hasFile && hasUrl) return L('Ya fayl yükləyin, ya da keçid yazın; ikisi birlikdə olmaz', 'Файл жүктеңіз немесе сілтеме жазыңыз; екеуі бірге болмайды', 'Upload a file or enter a link, not both');
      if (!hasFile && !hasUrl && !rec?.filePath) return L('Fayl yükləyin və ya https:// keçidi yazın', 'Файл жүктеңіз немесе https:// сілтемесін жазыңыз', 'Upload a file or enter an https:// link');
      if (hasUrl && !isSafeHttpsUrl(String(v.url))) return L('Keçid düzgün https:// ünvanı deyil', 'Сілтеме дұрыс https:// мекенжайы емес', 'The link is not a valid https:// address');
      return null;
    }}
    columns={[
      { header: L('Ad', 'Атауы', 'Name'), cell: (r) => <span className="font-semibold">{r.title}</span> },
      { header: L('Fənn', 'Пән', 'Subject'), cell: (r) => r.subject },
      { header: L('Növ', 'Түрі', 'Type'), cell: (r) => <Badge>{materialTypes[r.fileType]}</Badge> },
      { header: L('Mənbə', 'Дереккөз', 'Source'), cell: (r) => (r.filePath ? <span className="break-all text-sm">{r.fileName}{r.fileSize ? <span className="block text-xs text-muted">{formatBytes(r.fileSize)}</span> : null}</span> : <span className="text-sm text-muted">{L('Xarici keçid', 'Сыртқы сілтеме', 'External link')}</span>) },
      { header: L('Tarix', 'Күні', 'Date'), cell: (r) => formatDate(r.createdAt) },
    ]} />;
}

export function AdminEvents() {
  useLang();
  const cats = useCategoryMaps();
  useSeo(L('Tədbirlər (admin)', 'Іс-шаралар (admin)', 'Events (admin)'), undefined, { noindex: true });
  const fields: FieldDef[] = [
    { name: 'title', label: L('Ad', 'Атауы', 'Name'), type: 'text', required: true, min: 3, max: 160 },
    { name: 'description', label: L('Təsvir', 'Сипаттама', 'Description'), type: 'textarea', required: true, max: 4000 },
    { name: 'category', label: L('Kateqoriya', 'Санат', 'Category'), type: 'select', options: opts(cats.events), default: 'seminar' },
    { name: 'location', label: L('Yer', 'Орны', 'Location'), type: 'text', required: true, min: 2, max: 200 },
    { name: 'startsAt', label: L('Başlama vaxtı', 'Басталу уақыты', 'Start time'), type: 'datetime', required: true },
    { name: 'endsAt', label: L('Bitmə vaxtı (könüllü)', 'Аяқталу уақыты (міндетті емес)', 'End time (optional)'), type: 'datetime' },
    { name: 'registrationOpen', label: L('İştirak üçün qeydiyyat açıqdır', 'Қатысуға тіркеу ашық', 'Registration is open'), type: 'checkbox' },
  ];
  return <CrudPage<EventItem> title={L('Tədbirlər', 'Іс-шаралар', 'Events')} text={L('Tədbir yaradın və ya redaktə edin.', 'Іс-шара құрыңыз немесе өңдеңіз.', 'Create or edit events.')} singular={L('Tədbir', 'Іс-шара', 'Event')} api={eventsApi} translate={['title', 'description', 'location']} fields={fields}
    searchKeys={['title', 'location']} filter={{ label: L('Kateqoriya', 'Санат', 'Category'), key: 'category', options: opts(cats.events) }}
    validate={(v) => (v.endsAt && v.startsAt && String(v.endsAt) < String(v.startsAt) ? L('Bitmə vaxtı başlama vaxtından əvvəl ola bilməz', 'Аяқталу уақыты басталудан ерте болмауы керек', 'The end time cannot be before the start time') : null)}
    columns={[
      { header: L('Ad', 'Атауы', 'Name'), cell: (r) => <span className="font-semibold">{r.title}</span> },
      { header: L('Kateqoriya', 'Санат', 'Category'), cell: (r) => <Badge tone={cats.eventTone(r.category)}>{cats.events[r.category]}</Badge> },
      { header: L('Vaxt', 'Уақыты', 'Time'), cell: (r) => formatDateTime(r.startsAt) },
      { header: L('Yer', 'Орны', 'Location'), cell: (r) => r.location },
      { header: L('Qeydiyyat', 'Тіркеу', 'Registration'), cell: (r) => (r.registrationOpen ? <Badge tone="success">{L('Açıq', 'Ашық', 'Open')}</Badge> : <Badge>{L('Yox', 'Жоқ', 'No')}</Badge>) },
    ]} />;
}
