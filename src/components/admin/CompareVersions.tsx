import { L, useLang } from '@/lib/lang';
import { useState } from 'react';
import { SelectField } from '@/components/ui';
import { diffVersions, type ConfigVersion } from '@/services/siteConfig';
import { formatDateTime } from '@/utils/format';
import { LoadedDiff } from './DiffList';

/** İki vəziyyəti müqayisə: “əvvəl” → “sonra”. Hər versiya həmin saxlamadan ƏVVƏLKİ vəziyyəti göstərir; “current” = hazırkı saxlanılmış sayt. */
export function CompareVersions({ versions }: { versions: ConfigVersion[] }) {
  useLang();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('current');
  const opts = (
    <>
      <option value="current">{L('Hazırkı vəziyyət', 'Ағымдағы күй', 'Current state')}</option>
      {versions.map((v) => <option key={v.id} value={v.id}>{L(`${formatDateTime(v.createdAt)} tarixindən əvvəl (${v.author})`, `${formatDateTime(v.createdAt)} күніне дейін (${v.author})`, `Before ${formatDateTime(v.createdAt)} (${v.author})`)}</option>)}
    </>
  );
  return (
    <section aria-label={L('Versiyaları müqayisə et', 'Нұсқаларды салыстыру', 'Compare versions')} className="mb-6 grid gap-3 rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-lg font-bold">{L('Versiyaları müqayisə et', 'Нұсқаларды салыстыру', 'Compare versions')}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField label={L('Əvvəl', 'Бұрын', 'Before')} value={from} onChange={(e) => setFrom(e.target.value)}><option value="">{L('Seçin…', 'Таңдаңыз…', 'Select…')}</option>{opts}</SelectField>
        <SelectField label={L('Sonra', 'Кейін', 'After')} value={to} onChange={(e) => setTo(e.target.value)}>{opts}</SelectField>
      </div>
      {from && from === to && <p className="text-sm text-muted">{L('Eyni vəziyyət seçilib.', 'Бірдей күй таңдалды.', 'The same state is selected.')}</p>}
      {from && from !== to && <LoadedDiff deps={[from, to]} load={() => diffVersions(from, to)} />}
      {!from && <p className="text-sm text-muted">{L('Müqayisə üçün “Əvvəl” vəziyyətini seçin.', 'Салыстыру үшін «Бұрын» күйін таңдаңыз.', 'Select a “Before” state to compare.')}</p>}
    </section>
  );
}
