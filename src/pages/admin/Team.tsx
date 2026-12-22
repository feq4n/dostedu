import { L, useLang } from '@/lib/lang';
import { useMemo } from 'react';
import { Check } from 'lucide-react';
import { CrudPage, type FieldDef } from '@/components/admin/CrudPage';
import { Badge } from '@/components/ui';
import { initials } from '@/components/TeamCard';
import { publicFileUrl } from '@/services/files';
import { teamAdminApi } from '@/services/teamAdmin';
import { listUsers } from '@/services/users';
import { useAsync } from '@/hooks/useAsync';
import { PHOTO_ACCEPT } from '@/utils/upload';
import { isSafeHttpsUrl } from '@/utils/format';
import { useSeo } from '@/hooks/useSeo';
import type { TeamMember } from '@/types';

const urlHint = () => L('Könüllü. Yalnız https:// ilə başlayan ünvan', 'Міндетті емес. Тек https:// деп басталатын мекенжай', 'Optional. Only addresses starting with https://');
const baseFields = (): FieldDef[] => [
  { name: 'fullName', label: L('Ad və soyad', 'Аты-жөні', 'Full name'), type: 'text', required: true, min: 2, max: 100 },
  { name: 'jobTitle', label: L('Vəzifə / rol', 'Лауазымы / рөлі', 'Position / role'), type: 'text', required: true, min: 2, max: 100 },
  { name: 'college', label: L('Kollec', 'Колледж', 'College'), type: 'select', nullable: true, options: [{ value: 'az', label: L('ADPK (Azərbaycan)', 'ADPK (Әзербайжан)', 'ADPK (Azerbaijan)') }, { value: 'kz', label: L('Bukenov kolleci (Qazaxıstan)', 'Бөкенов колледжі (Қазақстан)', 'Bukenov College (Kazakhstan)') }], hint: L('Koordinatorun təmsil etdiyi kollec. Komanda səhifəsində qruplaşdırma üçün.', 'Үйлестіруші өкілдік ететін колледж. Команда бетінде топтастыру үшін.', 'The college the coordinator represents. Used for grouping on the team page.') },
  { name: 'bio', label: L('Qısa bio', 'Қысқаша өмірбаян', 'Short bio'), type: 'textarea', max: 600, blank: true },
  { name: 'photo', label: L('Şəkil', 'Фото', 'Photo'), type: 'file', accept: PHOTO_ACCEPT, hint: L('JPG, PNG və ya WEBP, ən çox 2 MB. Redaktə zamanı yeni şəkil seçsəniz köhnəsi əvəz olunur.', 'JPG, PNG немесе WEBP, ең көбі 2 МБ. Өңдеу кезінде жаңа фото таңдасаңыз, ескісі ауыстырылады.', 'JPG, PNG or WEBP, up to 2 MB. A new photo replaces the old one.') },
  { name: 'removePhoto', label: L('Mövcud şəkli sil', 'Қазіргі суретті жою', 'Remove current image'), type: 'checkbox' },
  { name: 'websiteUrl', label: L('Şəxsi sayt', 'Жеке сайт', 'Personal website'), type: 'url', max: 300, nullable: true, hint: urlHint() },
  { name: 'linkedinUrl', label: 'LinkedIn', type: 'url', max: 300, nullable: true, hint: urlHint() },
  { name: 'instagramUrl', label: 'Instagram', type: 'url', max: 300, nullable: true, hint: urlHint() },
  { name: 'githubUrl', label: 'GitHub', type: 'url', max: 300, nullable: true, hint: urlHint() },
  { name: 'telegramUrl', label: 'Telegram', type: 'url', max: 300, nullable: true, hint: urlHint() },
  { name: 'profileId', label: L('Mesaj üçün hesab', 'Хабарлама алатын аккаунт', 'Account for messages'), type: 'select', nullable: true, hint: L('Könüllü. Seçilərsə, kartda «Mesaj göndər» düyməsi görünür və tələbə mesajları bu hesaba çatır. Yalnız admin və redaktor hesabları seçilə bilər.', 'Міндетті емес. Таңдалса, картада «Хабарлама жіберу» батырмасы шығады және студент хабарламалары осы аккаунтқа келеді. Тек әкімші мен редактор аккаунттарын таңдауға болады.', 'Optional. If selected, the card shows a “Send message” button and student messages go to this account. Only admin and editor accounts can be chosen.') },
  { name: 'sortOrder', label: L('Sıra nömrəsi', 'Реттік нөмірі', 'Order number'), type: 'text', numeric: true, default: 1000, hint: L('Kiçik rəqəm əvvəldə görünür. Cədvəldəki oxlarla da dəyişə bilərsiniz.', 'Кіші сан алдымен көрсетіледі. Кестедегі көрсеткілермен де өзгертуге болады.', 'Smaller numbers appear first. You can also use the arrows.') },
  { name: 'active', label: L('Aktivdir (saytda göstərilsin)', 'Белсенді (сайтта көрсетілсін)', 'Active (show on the site)'), type: 'checkbox', default: true },
];
const urlKeys = ['websiteUrl', 'linkedinUrl', 'instagramUrl', 'githubUrl', 'telegramUrl'] as const;

export function AdminTeam() {
  const lang = useLang();
  useSeo(L('Əməkdaşlar (admin)', 'Қызметкерлер (admin)', 'Staff (admin)'), undefined, { noindex: true });
  const { data: users } = useAsync(() => listUsers(), []);
  const fields = useMemo<FieldDef[]>(() => {
    const accounts = (users ?? []).filter((u) => u.role === 'admin' || u.role === 'editor')
      .map((u) => ({ value: u.uid, label: `${u.firstName} ${u.lastName} (${u.email})` }));
    return baseFields().map((f) => (f.name !== 'profileId' ? f : {
      ...f,
      options: (v: Record<string, unknown>) => {
        const cur = typeof v.profileId === 'string' ? v.profileId : '';
        const known = !cur || accounts.some((a) => a.value === cur);
        return [{ value: '', label: L('Bağlı deyil (mesaj qəbul etmir)', 'Байланбаған (хабарлама қабылдамайды)', 'Not linked (does not receive messages)') }, ...(known ? [] : [{ value: cur, label: L('Cari hesab', 'Қазіргі аккаунт', 'Current account') }]), ...accounts];
      },
    }));
  }, [users, lang]);
  return <CrudPage<TeamMember> title={L('Əməkdaşlar', 'Қызметкерлер', 'Staff')} text={L('Koordinatorları, müəllimləri və əməkdaşları əlavə edin, redaktə edin, sıralayın, gizlədin və ya silin.', 'Үйлестірушілерді, оқытушыларды және қызметкерлерді қосыңыз, өңдеңіз, реттеңіз, жасырыңыз немесе жойыңыз.', 'Add, edit, reorder, hide or delete coordinators, teachers and staff.')} singular={L('Əməkdaş', 'Қызметкер', 'Staff member')} api={teamAdminApi} translate={['jobTitle', 'bio']} fields={fields} includeDrafts sortKey="sortOrder"
    searchKeys={['fullName', 'jobTitle']}
    validate={(v) => {
      if (urlKeys.some((k) => v[k] && !isSafeHttpsUrl(String(v[k])))) return L('Keçidlər düzgün https:// ünvanı olmalıdır', 'Сілтемелер дұрыс https:// мекенжайы болуы керек', 'Links must be valid https:// addresses');
      return Number.isInteger(v.sortOrder) ? null : L('Sıra nömrəsi tam ədəd olmalıdır', 'Реттік нөмірі бүтін сан болуы керек', 'The order number must be a whole number');
    }}
    columns={[
      { header: L('Əməkdaş', 'Қызметкер', 'Staff member'), cell: (r) => {
        const src = publicFileUrl('team-photos', r.photoPath);
        return (
          <span className="flex items-center gap-3">
            {src ? <img src={src} alt="" width={40} height={40} loading="lazy" className="size-10 rounded-full object-cover" /> : <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand" aria-hidden>{initials(r.fullName)}</span>}
            <span className="min-w-0"><span className="block break-words font-semibold">{r.fullName}</span><span className="block text-xs text-muted">{r.jobTitle}</span></span>
          </span>
        );
      } },
      { header: L('Sıra', 'Реті', 'Order'), cell: (r) => r.sortOrder },
      { header: L('Mesaj', 'Хабарлама', 'Messages'), cell: (r) => (r.profileId ? <Badge tone="brand">{L('Qəbul edir', 'Қабылдайды', 'Receives')}</Badge> : <Badge>{L('Bağlı deyil', 'Байланбаған', 'Not linked')}</Badge>) },
      { header: L('Status', 'Күйі', 'Status'), cell: (r) => (r.active ? <Badge tone="success"><Check className="size-3" aria-hidden />{L('Aktiv', 'Белсенді', 'Active')}</Badge> : <Badge>{L('Gizli', 'Жасырын', 'Hidden')}</Badge>) },
    ]} />;
}
