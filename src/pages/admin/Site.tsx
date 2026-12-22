import { L, useLang } from '@/lib/lang';
import { Check } from 'lucide-react';
import { CrudPage, type FieldDef } from '@/components/admin/CrudPage';
import { Badge } from '@/components/ui';
import { achievementsApi, meetingsApi, cultureApi, faqApi, footerLinksApi, projectsApi, type Resource } from '@/services/content';
import { isSafeFooterUrl, reloadFooterLinks } from '@/services/site';
import { useSeo } from '@/hooks/useSeo';
import type { MeetingItem, Achievement, CulturePost, FaqItem, FooterLink, ProjectItem } from '@/types';

const projectFields = (): FieldDef[] => [
  { name: 'title', label: L('Başlıq', 'Тақырып', 'Title'), type: 'text', required: true, min: 3, max: 150 },
  { name: 'kind', label: L('Növ', 'Түрі', 'Type'), type: 'select', required: true, default: 'project', options: [{ value: 'project', label: L('Layihə', 'Жоба', 'Project') }, { value: 'competition', label: L('Müsabiqə', 'Байқау', 'Competition') }] },
  { name: 'description', label: L('Təsvir', 'Сипаттама', 'Description'), type: 'textarea', required: true, min: 3, max: 4000 },
  { name: 'deadline', label: L('Son tarix (istəyə görə)', 'Соңғы мерзім (міндетті емес)', 'Deadline (optional)'), type: 'text', max: 60 },
  { name: 'result', label: L('Nəticə (istəyə görə)', 'Нәтиже (міндетті емес)', 'Result (optional)'), type: 'textarea', max: 2000 },
  { name: 'published', label: L('Dərc edilsin', 'Жариялау', 'Publish'), type: 'checkbox', default: false },
];

export function AdminProjects() {
  useLang();
  useSeo(L('Layihələr (admin)', 'Жобалар (admin)', 'Projects (admin)'), undefined, { noindex: true });
  return <CrudPage<ProjectItem> title={L('Layihələr və müsabiqələr', 'Жобалар мен байқаулар', 'Projects and competitions')} text={L('Əlavə edin, redaktə edin və ya silin.', 'Қосыңыз, өңдеңіз немесе жойыңыз.', 'Add, edit or delete.')} singular={L('Layihə', 'Жоба', 'Project')} api={projectsApi} translate={['title', 'description', 'deadline', 'result']} fields={projectFields()} includeDrafts
    searchKeys={['title', 'description']}
    columns={[
      { header: L('Başlıq', 'Тақырып', 'Title'), cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.published ? <Badge tone="success">{L('Dərc edilib', 'Жарияланған', 'Published')}</Badge> : <Badge>{L('Qaralama', 'Жоба нұсқасы', 'Draft')}</Badge>) },
    ]} />;
}

const meetingFields = (): FieldDef[] => [
  { name: 'title', label: L('Başlıq', 'Тақырып', 'Title'), type: 'text', required: true, min: 3, max: 150 },
  { name: 'description', label: L('Təsvir', 'Сипаттама', 'Description'), type: 'textarea', max: 2000, blank: true },
  { name: 'startsAt', label: L('Başlama vaxtı', 'Басталу уақыты', 'Start time'), type: 'datetime', required: true },
  { name: 'endsAt', label: L('Bitmə vaxtı (istəyə görə)', 'Аяқталу уақыты (міндетті емес)', 'End time (optional)'), type: 'datetime', nullable: true },
  { name: 'url', label: L('Görüş linki (https://…)', 'Кездесу сілтемесі (https://…)', 'Meeting link (https://…)'), type: 'text', required: true, max: 500 },
  { name: 'published', label: L('Dərc edilsin', 'Жариялау', 'Publish'), type: 'checkbox', default: false },
];

export function AdminMeetings() {
  useLang();
  useSeo(L('Canlı görüşlər (admin)', 'Тікелей кездесулер (admin)', 'Live meetings (admin)'), undefined, { noindex: true });
  return <CrudPage<MeetingItem> title={L('Canlı görüşlər', 'Тікелей кездесулер', 'Live meetings')} text={L('Onlayn görüş əlavə edin. Link yalnız daxil olmuş istifadəçilərə göstərilir.', 'Онлайн кездесу қосыңыз. Сілтеме тек жүйеге кірген пайдаланушыларға көрсетіледі.', 'Add an online meeting. The link is shown only to signed-in users.')} singular={L('Görüş', 'Кездесу', 'Meeting')} api={meetingsApi} translate={['title', 'description']} fields={meetingFields()} includeDrafts
    validate={(v) => (!/^https:\/\/\S+$/.test(String(v.url ?? '')) ? L('Link https:// ilə başlamalıdır', 'Сілтеме https:// деп басталуы керек', 'The link must start with https://') : v.endsAt && v.startsAt && String(v.endsAt) <= String(v.startsAt) ? L('Bitmə vaxtı başlamadan sonra olmalıdır', 'Аяқталу уақыты басталудан кейін болуы керек', 'The end time must be after the start time') : null)}
    searchKeys={['title', 'description']}
    columns={[
      { header: L('Başlıq', 'Тақырып', 'Title'), cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.published ? <Badge tone="success">{L('Dərc edilib', 'Жарияланған', 'Published')}</Badge> : <Badge>{L('Qaralama', 'Жоба нұсқасы', 'Draft')}</Badge>) },
    ]} />;
}

const achievementFields = (): FieldDef[] => [
  { name: 'title', label: L('Başlıq', 'Тақырып', 'Title'), type: 'text', required: true, min: 3, max: 150 },
  { name: 'description', label: L('Təsvir', 'Сипаттама', 'Description'), type: 'textarea', max: 2000, blank: true },
  { name: 'college', label: L('Kollec (istəyə görə)', 'Колледж (міндетті емес)', 'College (optional)'), type: 'select', nullable: true, options: [{ value: 'az', label: L('ADPK (Azərbaycan)', 'ADPK (Әзербайжан)', 'ADPK (Azerbaijan)') }, { value: 'kz', label: L('Bukenov kolleci (Qazaxıstan)', 'Бөкенов колледжі (Қазақстан)', 'Bukenov College (Kazakhstan)') }] },
  { name: 'achievedOn', label: L('Tarix (YYYY-AA-GG)', 'Күні (ЖЖЖЖ-АА-КК)', 'Date (YYYY-MM-DD)'), type: 'text', required: true, max: 10, default: new Date().toISOString().slice(0, 10) },
  { name: 'published', label: L('Dərc edilsin', 'Жариялау', 'Publish'), type: 'checkbox', default: false },
];

export function AdminAchievements() {
  useLang();
  useSeo(L('Nailiyyətlər (admin)', 'Жетістіктер (admin)', 'Achievements (admin)'), undefined, { noindex: true });
  return <CrudPage<Achievement> title={L('Nailiyyətlər', 'Жетістіктер', 'Achievements')} text={L('Müsabiqə nəticələrini əlavə edin. Qalibləri «Qaliblər» bölməsində əlavə edin.', 'Байқау нәтижелерін қосыңыз. Жеңімпаздарды «Жеңімпаздар» бөлімінде қосыңыз.', 'Add competition results. Add winners in the “Winners” section.')} singular={L('Nailiyyət', 'Жетістік', 'Achievement')} api={achievementsApi} translate={['title', 'description']} fields={achievementFields()} includeDrafts
    searchKeys={['title', 'description']}
    columns={[
      { header: L('Başlıq', 'Тақырып', 'Title'), cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.published ? <Badge tone="success">{L('Dərc edilib', 'Жарияланған', 'Published')}</Badge> : <Badge>{L('Qaralama', 'Жоба нұсқасы', 'Draft')}</Badge>) },
    ]} />;
}

const cultureFields = (): FieldDef[] => [
  { name: 'title', label: L('Başlıq', 'Тақырып', 'Title'), type: 'text', required: true, min: 3, max: 150 },
  { name: 'category', label: L('Bölmə', 'Бөлім', 'Section'), type: 'select', required: true, default: 'values', options: [{ value: 'values', label: L('Milli dəyərlər', 'Ұлттық құндылықтар', 'National values') }, { value: 'traditions', label: L('Adət-ənənələr', 'Салт-дәстүрлер', 'Traditions') }, { value: 'student_life', label: L('Tələbə həyatı', 'Студенттік өмір', 'Student life') }] },
  { name: 'college', label: L('Kollec (istəyə görə)', 'Колледж (міндетті емес)', 'College (optional)'), type: 'select', nullable: true, options: [{ value: 'az', label: L('ADPK (Azərbaycan)', 'ADPK (Әзербайжан)', 'ADPK (Azerbaijan)') }, { value: 'kz', label: L('Bukenov kolleci (Qazaxıstan)', 'Бөкенов колледжі (Қазақстан)', 'Bukenov College (Kazakhstan)') }] },
  { name: 'body', label: L('Mətn', 'Мәтін', 'Text'), type: 'textarea', required: true, min: 3, max: 8000 },
  { name: 'published', label: L('Dərc edilsin', 'Жариялау', 'Publish'), type: 'checkbox', default: false },
];

export function AdminCulture() {
  useLang();
  useSeo(L('Mədəniyyət və dostluq (admin)', 'Мәдениет және достық (admin)', 'Culture and friendship (admin)'), undefined, { noindex: true });
  return <CrudPage<CulturePost> title={L('Mədəniyyət və dostluq', 'Мәдениет және достық', 'Culture and friendship')} text={L('Yazı əlavə edin, redaktə edin və ya silin.', 'Жазба қосыңыз, өңдеңіз немесе жойыңыз.', 'Add, edit or delete posts.')} singular={L('Yazı', 'Жазба', 'Post')} api={cultureApi} translate={['title', 'body']} fields={cultureFields()} includeDrafts
    searchKeys={['title', 'body']}
    columns={[
      { header: L('Başlıq', 'Тақырып', 'Title'), cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.published ? <Badge tone="success">{L('Dərc edilib', 'Жарияланған', 'Published')}</Badge> : <Badge>{L('Qaralama', 'Жоба нұсқасы', 'Draft')}</Badge>) },
    ]} />;
}

const faqFields = (): FieldDef[] => [
  { name: 'question', label: L('Sual', 'Сұрақ', 'Question'), type: 'text', required: true, min: 3, max: 200 },
  { name: 'answer', label: L('Cavab', 'Жауап', 'Answer'), type: 'textarea', required: true, min: 3, max: 2000 },
  { name: 'sortOrder', label: L('Sıra nömrəsi', 'Реттік нөмірі', 'Order number'), type: 'text', numeric: true, default: 1000, hint: L('Kiçik rəqəm əvvəldə görünür. Sıranı cədvəldəki oxlarla da dəyişə bilərsiniz.', 'Кіші сан алдымен көрсетіледі. Ретті кестедегі көрсеткілермен де өзгертуге болады.', 'Smaller numbers appear first. You can also reorder with the arrows.') },
  { name: 'active', label: L('Aktivdir (saytda göstərilsin)', 'Белсенді (сайтта көрсетілсін)', 'Active (show on the site)'), type: 'checkbox', default: true },
];

export function AdminFaq() {
  useLang();
  useSeo(L('SSS (admin)', 'Жиі қойылатын сұрақтар (admin)', 'FAQ (admin)'), undefined, { noindex: true });
  return <CrudPage<FaqItem> title={L('Tez-tez verilən suallar', 'Жиі қойылатын сұрақтар', 'Frequently asked questions')} text={L('Sual-cavab əlavə edin, redaktə edin, sıralayın və ya silin.', 'Сұрақ-жауап қосыңыз, өңдеңіз, реттеңіз немесе жойыңыз.', 'Add, edit, reorder or delete questions and answers.')} singular={L('Sual', 'Сұрақ', 'Question')} api={faqApi} translate={['question', 'answer']} fields={faqFields()} includeDrafts sortKey="sortOrder"
    searchKeys={['question', 'answer']}
    validate={(v) => (Number.isInteger(v.sortOrder) ? null : L('Sıra nömrəsi tam ədəd olmalıdır', 'Реттік нөмірі бүтін сан болуы керек', 'The order number must be a whole number'))}
    columns={[
      { header: L('Sual', 'Сұрақ', 'Question'), cell: (r) => <span className="break-words font-semibold">{r.question}</span> },
      { header: L('Sıra', 'Реті', 'Order'), cell: (r) => r.sortOrder },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.active ? <Badge tone="success"><Check className="size-3" aria-hidden />{L('Aktiv', 'Белсенді', 'Active')}</Badge> : <Badge>{L('Gizli', 'Жасырын', 'Hidden')}</Badge>) },
    ]} />;
}

/** Footer keçidi dəyişəndə ictimai footer dərhal yenilənir. */
const footerAdminApi: Resource<FooterLink> = {
  list: (o) => footerLinksApi.list(o),
  get: (id) => footerLinksApi.get(id),
  async create(d) { const id = await footerLinksApi.create(d); await reloadFooterLinks(); return id; },
  async update(id, d) { await footerLinksApi.update(id, d); await reloadFooterLinks(); },
  async remove(id) { await footerLinksApi.remove(id); await reloadFooterLinks(); },
};

const footerFields = (): FieldDef[] => [
  { name: 'label', label: L('Mətn', 'Мәтін', 'Text'), type: 'text', required: true, min: 2, max: 60 },
  { name: 'url', label: L('Keçid', 'Сілтеме', 'Link'), type: 'text', required: true, max: 500, hint: L('Daxili səhifə üçün /contact kimi, xarici üçün https:// ilə başlayan ünvan', 'Ішкі бет үшін /contact сияқты, сыртқы бет үшін https:// деп басталатын мекенжай', 'For an internal page use e.g. /contact; for external, an https:// address') },
  { name: 'sortOrder', label: L('Sıra nömrəsi', 'Реттік нөмірі', 'Order number'), type: 'text', numeric: true, default: 1000 },
  { name: 'active', label: L('Aktivdir (footer-də göstərilsin)', 'Белсенді (футерде көрсетілсін)', 'Active (show in the footer)'), type: 'checkbox', default: true },
];

export function AdminFooter() {
  useLang();
  useSeo(L('Footer (admin)', 'Футер (admin)', 'Footer (admin)'), undefined, { noindex: true });
  return <CrudPage<FooterLink> title={L('Footer keçidləri', 'Футер сілтемелері', 'Footer links')} text={L('Saytın alt hissəsindəki naviqasiya keçidləri. Developer qeydi kodda sabitdir.', 'Сайттың төменгі бөлігіндегі навигация сілтемелері. Әзірлеуші жазуы кодта тұрақты.', 'Navigation links at the bottom of the site. The developer credit is fixed in code.')} singular={L('Keçid', 'Сілтеме', 'Link')} api={footerAdminApi} translate={['label']} fields={footerFields()} includeDrafts sortKey="sortOrder"
    searchKeys={['label', 'url']}
    validate={(v) => {
      if (!isSafeFooterUrl(String(v.url ?? ''))) return L('Keçid /yol (daxili) və ya https:// ilə başlamalıdır', 'Сілтеме /жол (ішкі) немесе https:// деп басталуы керек', 'The link must start with /path (internal) or https://');
      return Number.isInteger(v.sortOrder) ? null : L('Sıra nömrəsi tam ədəd olmalıdır', 'Реттік нөмірі бүтін сан болуы керек', 'The order number must be a whole number');
    }}
    columns={[
      { header: L('Mətn', 'Мәтін', 'Text'), cell: (r) => <span className="font-semibold">{r.label}</span> },
      { header: L('Keçid', 'Сілтеме', 'Link'), cell: (r) => <span className="break-all text-muted">{r.url}</span> },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.active ? <Badge tone="success">{L('Aktiv', 'Белсенді', 'Active')}</Badge> : <Badge>{L('Gizli', 'Жасырын', 'Hidden')}</Badge>) },
    ]} />;
}
