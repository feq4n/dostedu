import { Check } from 'lucide-react';
import { CrudPage, type FieldDef } from '@/components/admin/CrudPage';
import { Badge } from '@/components/ui';
import { achievementsApi, meetingsApi, cultureApi, faqApi, footerLinksApi, projectsApi, type Resource } from '@/services/content';
import { isSafeFooterUrl, reloadFooterLinks } from '@/services/site';
import { useSeo } from '@/hooks/useSeo';
import type { MeetingItem, Achievement, CulturePost, FaqItem, FooterLink, ProjectItem } from '@/types';

const projectFields: FieldDef[] = [
  { name: 'title', label: 'Başlıq', type: 'text', required: true, min: 3, max: 150 },
  { name: 'kind', label: 'Növ', type: 'select', required: true, default: 'project', options: [{ value: 'project', label: 'Layihə' }, { value: 'competition', label: 'Müsabiqə' }] },
  { name: 'description', label: 'Təsvir', type: 'textarea', required: true, min: 3, max: 4000 },
  { name: 'deadline', label: 'Son tarix (istəyə görə)', type: 'text', max: 60 },
  { name: 'result', label: 'Nəticə (istəyə görə)', type: 'textarea', max: 2000 },
  { name: 'published', label: 'Dərc edilsin', type: 'checkbox', default: false },
];

export function AdminProjects() {
  useSeo('Layihələr (admin)', undefined, { noindex: true });
  return <CrudPage<ProjectItem> title="Layihələr və müsabiqələr" text="Əlavə edin, redaktə edin və ya silin." singular="Layihə" api={projectsApi} fields={projectFields} includeDrafts
    searchKeys={['title', 'description']}
    columns={[
      { header: 'Başlıq', cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: 'Status', cell: (r) => (r.published ? <Badge tone="success">Dərc edilib</Badge> : <Badge>Qaralama</Badge>) },
    ]} />;
}

const meetingFields: FieldDef[] = [
  { name: 'title', label: 'Başlıq', type: 'text', required: true, min: 3, max: 150 },
  { name: 'description', label: 'Təsvir', type: 'textarea', max: 2000, blank: true },
  { name: 'startsAt', label: 'Başlama vaxtı', type: 'datetime', required: true },
  { name: 'endsAt', label: 'Bitmə vaxtı (istəyə görə)', type: 'datetime', nullable: true },
  { name: 'url', label: 'Görüş linki (https://…)', type: 'text', required: true, max: 500 },
  { name: 'published', label: 'Dərc edilsin', type: 'checkbox', default: false },
];

export function AdminMeetings() {
  useSeo('Canlı görüşlər (admin)', undefined, { noindex: true });
  return <CrudPage<MeetingItem> title="Canlı görüşlər" text="Onlayn görüş əlavə edin. Link yalnız daxil olmuş istifadəçilərə göstərilir." singular="Görüş" api={meetingsApi} fields={meetingFields} includeDrafts
    validate={(v) => (!/^https:\/\/\S+$/.test(String(v.url ?? '')) ? 'Link https:// ilə başlamalıdır' : v.endsAt && v.startsAt && String(v.endsAt) <= String(v.startsAt) ? 'Bitmə vaxtı başlamadan sonra olmalıdır' : null)}
    searchKeys={['title', 'description']}
    columns={[
      { header: 'Başlıq', cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: 'Status', cell: (r) => (r.published ? <Badge tone="success">Dərc edilib</Badge> : <Badge>Qaralama</Badge>) },
    ]} />;
}

const achievementFields: FieldDef[] = [
  { name: 'title', label: 'Başlıq', type: 'text', required: true, min: 3, max: 150 },
  { name: 'description', label: 'Təsvir', type: 'textarea', max: 2000, blank: true },
  { name: 'college', label: 'Kollec (istəyə görə)', type: 'select', nullable: true, options: [{ value: 'az', label: 'ADPK (Azərbaycan)' }, { value: 'kz', label: 'Bukenov kolleci (Qazaxıstan)' }] },
  { name: 'achievedOn', label: 'Tarix (YYYY-AA-GG)', type: 'text', required: true, max: 10, default: new Date().toISOString().slice(0, 10) },
  { name: 'published', label: 'Dərc edilsin', type: 'checkbox', default: false },
];

export function AdminAchievements() {
  useSeo('Nailiyyətlər (admin)', undefined, { noindex: true });
  return <CrudPage<Achievement> title="Nailiyyətlər" text="Müsabiqə nəticələrini əlavə edin. Qalibləri «Qaliblər» bölməsində əlavə edin." singular="Nailiyyət" api={achievementsApi} fields={achievementFields} includeDrafts
    searchKeys={['title', 'description']}
    columns={[
      { header: 'Başlıq', cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: 'Status', cell: (r) => (r.published ? <Badge tone="success">Dərc edilib</Badge> : <Badge>Qaralama</Badge>) },
    ]} />;
}

const cultureFields: FieldDef[] = [
  { name: 'title', label: 'Başlıq', type: 'text', required: true, min: 3, max: 150 },
  { name: 'category', label: 'Bölmə', type: 'select', required: true, default: 'values', options: [{ value: 'values', label: 'Milli dəyərlər' }, { value: 'traditions', label: 'Adət-ənənələr' }, { value: 'student_life', label: 'Tələbə həyatı' }] },
  { name: 'college', label: 'Kollec (istəyə görə)', type: 'select', nullable: true, options: [{ value: 'az', label: 'ADPK (Azərbaycan)' }, { value: 'kz', label: 'Bukenov kolleci (Qazaxıstan)' }] },
  { name: 'body', label: 'Mətn', type: 'textarea', required: true, min: 3, max: 8000 },
  { name: 'published', label: 'Dərc edilsin', type: 'checkbox', default: false },
];

export function AdminCulture() {
  useSeo('Mədəniyyət və dostluq (admin)', undefined, { noindex: true });
  return <CrudPage<CulturePost> title="Mədəniyyət və dostluq" text="Yazı əlavə edin, redaktə edin və ya silin." singular="Yazı" api={cultureApi} fields={cultureFields} includeDrafts
    searchKeys={['title', 'body']}
    columns={[
      { header: 'Başlıq', cell: (r) => <span className="break-words font-semibold">{r.title}</span> },
      { header: 'Status', cell: (r) => (r.published ? <Badge tone="success">Dərc edilib</Badge> : <Badge>Qaralama</Badge>) },
    ]} />;
}

const faqFields: FieldDef[] = [
  { name: 'question', label: 'Sual', type: 'text', required: true, min: 3, max: 200 },
  { name: 'answer', label: 'Cavab', type: 'textarea', required: true, min: 3, max: 2000 },
  { name: 'sortOrder', label: 'Sıra nömrəsi', type: 'text', numeric: true, default: 1000, hint: 'Kiçik rəqəm əvvəldə görünür. Sıranı cədvəldəki oxlarla da dəyişə bilərsiniz.' },
  { name: 'active', label: 'Aktivdir (saytda göstərilsin)', type: 'checkbox', default: true },
];

export function AdminFaq() {
  useSeo('SSS (admin)', undefined, { noindex: true });
  return <CrudPage<FaqItem> title="Tez-tez verilən suallar" text="Sual-cavab əlavə edin, redaktə edin, sıralayın və ya silin." singular="Sual" api={faqApi} fields={faqFields} includeDrafts sortKey="sortOrder"
    searchKeys={['question', 'answer']}
    validate={(v) => (Number.isInteger(v.sortOrder) ? null : 'Sıra nömrəsi tam ədəd olmalıdır')}
    columns={[
      { header: 'Sual', cell: (r) => <span className="break-words font-semibold">{r.question}</span> },
      { header: 'Sıra', cell: (r) => r.sortOrder },
      { header: 'Status', cell: (r) => (r.active ? <Badge tone="success"><Check className="size-3" aria-hidden />Aktiv</Badge> : <Badge>Gizli</Badge>) },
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

const footerFields: FieldDef[] = [
  { name: 'label', label: 'Mətn', type: 'text', required: true, min: 2, max: 60 },
  { name: 'url', label: 'Keçid', type: 'text', required: true, max: 500, hint: 'Daxili səhifə üçün /contact kimi, xarici üçün https:// ilə başlayan ünvan' },
  { name: 'sortOrder', label: 'Sıra nömrəsi', type: 'text', numeric: true, default: 1000 },
  { name: 'active', label: 'Aktivdir (footer-də göstərilsin)', type: 'checkbox', default: true },
];

export function AdminFooter() {
  useSeo('Footer (admin)', undefined, { noindex: true });
  return <CrudPage<FooterLink> title="Footer keçidləri" text="Saytın alt hissəsindəki naviqasiya keçidləri. Developer qeydi kodda sabitdir." singular="Keçid" api={footerAdminApi} fields={footerFields} includeDrafts sortKey="sortOrder"
    searchKeys={['label', 'url']}
    validate={(v) => {
      if (!isSafeFooterUrl(String(v.url ?? ''))) return 'Keçid /yol (daxili) və ya https:// ilə başlamalıdır';
      return Number.isInteger(v.sortOrder) ? null : 'Sıra nömrəsi tam ədəd olmalıdır';
    }}
    columns={[
      { header: 'Mətn', cell: (r) => <span className="font-semibold">{r.label}</span> },
      { header: 'Keçid', cell: (r) => <span className="break-all text-muted">{r.url}</span> },
      { header: 'Status', cell: (r) => (r.active ? <Badge tone="success">Aktiv</Badge> : <Badge>Gizli</Badge>) },
    ]} />;
}
