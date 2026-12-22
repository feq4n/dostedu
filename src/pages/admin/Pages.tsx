import { Check } from 'lucide-react';
import { L, useLang } from '@/lib/lang';
import { CrudPage, type FieldDef } from '@/components/admin/CrudPage';
import { Badge } from '@/components/ui';
import { useSeo } from '@/hooks/useSeo';
import { customPagesApi, RESERVED_SLUGS } from '@/services/customPages';
import type { CustomPage } from '@/types';

const getFields = (): FieldDef[] => [
  { name: 'title', label: L('Başlıq', 'Тақырып', 'Title'), type: 'text', required: true, min: 2, max: 120 },
  { name: 'slug', label: L('Ünvan (slug)', 'Мекенжай (slug)', 'URL slug'), type: 'text', required: true, min: 2, max: 60, hint: L('Yalnız kiçik latın hərfləri, rəqəm və tire: məsələn qebul-qaydalari. Səhifə /p/qebul-qaydalari ünvanında açılır.', 'Тек кіші латын әріптері, сандар және дефис: мысалы, qebul-qaydalari. Бет /p/qebul-qaydalari мекенжайында ашылады.', 'Use lowercase Latin letters, numbers and hyphens only, e.g. admission-rules. The page opens at /p/admission-rules.') },
  { name: 'summary', label: L('Qısa təsvir (başlığın altında)', 'Қысқаша сипаттама (тақырып астында)', 'Short description (below title)'), type: 'text', max: 300, blank: true },
  { name: 'body', label: L('Məzmun (Markdown)', 'Мазмұны (Markdown)', 'Content (Markdown)'), type: 'textarea', max: 30000, blank: true, hint: L('# Başlıq, **qalın**, *kursiv*, - siyahı, [mətn](https://...) və sadə cədvəl dəstəklənir. Xam HTML işləmir.', '# Тақырып, **қалың**, *курсив*, - тізім, [мәтін](https://...) және қарапайым кесте қолдау табады. Шикі HTML жұмыс істемейді.', '# Heading, **bold**, *italic*, - lists, [links](https://...) and simple tables are supported. Raw HTML is not supported.') },
  { name: 'sortOrder', label: L('Sıra nömrəsi', 'Реттік нөмірі', 'Sort order'), type: 'text', numeric: true, default: 1000 },
  { name: 'active', label: L('Aktivdir (saytda açılsın)', 'Белсенді (сайтта ашылсын)', 'Active (visible on site)'), type: 'checkbox', default: true },
];

export function AdminPages() {
  useLang();
  const fields = getFields();
  useSeo(L('Əlavə səhifələr (admin)', 'Қосымша беттер (admin)', 'Custom pages (admin)'), undefined, { noindex: true });
  return <CrudPage<CustomPage> title={L('Əlavə səhifələr', 'Қосымша беттер', 'Custom pages')} text={L('Kod yazmadan yeni səhifələr yaradın (qəbul qaydaları, əlaqə qrafiki və s.). Menyuya əlavə etmək üçün “Görünüş və tənzimləmələr → Menyu” bölməsində /p/ünvan keçidini yazın.', 'Код жазбай жаңа беттер жасаңыз (қабылдау ережелері, байланыс кестесі және т.б.). Мәзірге қосу үшін “Көрініс және баптаулар → Мәзір” бөлімінде /p/мекенжай сілтемесін енгізіңіз.', 'Create pages without coding (admission rules, contact hours, etc.). To add one to the menu, enter its /p/ path under “Appearance & settings → Menu”.')} singular={L('Səhifə', 'Бет', 'Page')}
    api={customPagesApi} fields={fields} includeDrafts sortKey="sortOrder" searchKeys={['title', 'slug']}
    validate={(v) => {
      const slug = String(v.slug ?? '');
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return L('Ünvan yalnız kiçik latın hərfləri, rəqəm və tiredən ibarət olmalıdır (məs. qebul-qaydalari)', 'Мекенжай тек кіші латын әріптерінен, сандардан және дефистен тұруы керек (мыс. qebul-qaydalari)', 'Use lowercase Latin letters, numbers and hyphens only (e.g. admission-rules)');
      if (RESERVED_SLUGS.includes(slug)) return L('Bu ünvan sistem tərəfindən istifadə olunur, başqa ad seçin', 'Бұл мекенжай жүйеде қолданылып тұр, басқа атау таңдаңыз', 'This path is reserved by the system; choose another one');
      return Number.isInteger(v.sortOrder) ? null : L('Sıra nömrəsi tam ədəd olmalıdır', 'Реттік нөмір бүтін сан болуы керек', 'Sort order must be a whole number');
    }}
    columns={[
      { header: L('Başlıq', 'Тақырып', 'Title'), cell: (r) => <span className="font-semibold">{r.title}</span> },
      { header: L('Ünvan', 'Мекенжай', 'URL'), cell: (r) => <span className="break-all text-muted">/p/{r.slug}</span> },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.active ? <Badge tone="success"><Check className="size-3" aria-hidden />{L('Aktiv', 'Белсенді', 'Active')}</Badge> : <Badge>{L('Gizli', 'Жасырын', 'Hidden')}</Badge>) },
    ]} />;
}
