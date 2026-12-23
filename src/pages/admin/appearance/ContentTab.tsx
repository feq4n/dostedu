import { tl } from '@/lib/adminLabels';
import { L, useLang } from '@/lib/lang';
import { RotateCcw } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import {
  ANNOUNCEMENT_CAT_KEYS, CAT_TONES, DEFAULT_CATEGORIES, EVENT_CAT_KEYS,
  type CatTone, type CategoriesConfig, type CategoryDef,
} from '@/lib/siteConfig';
import { Panel, selectCls, type TabProps } from './shared';

function CategoryRows<K extends string>({ title, keys, value, defaults, onChange }: {
  title: string; keys: readonly K[]; value: Record<K, CategoryDef>; defaults: Record<K, CategoryDef>; onChange: (v: Record<K, CategoryDef>) => void;
}) {
  useLang();
  const patch = (k: K, p: Partial<CategoryDef>) => onChange({ ...value, [k]: { ...value[k], ...p } });
  return (
    <Panel title={title} text={L('Kateqoriyanın açarı sabitdir (bazaya bağlıdır); adı və rəngi dəyişə bilərsiniz.', 'Санат кілті тұрақты (дерекқорға байланған); атауы мен түсін өзгертуге болады.', 'The category key is fixed (tied to the database); you can change its name and color.')}>
      <ul className="grid gap-3">
        {keys.map((k) => (
          <li key={k} className="grid gap-2 rounded-xl border border-line bg-surface-2/50 p-3 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-center">
            <div className="grid gap-2 sm:col-span-1">
              <label className="grid gap-1 text-xs font-semibold text-muted">{L('Ad (AZ)', 'Атауы (AZ)', 'Name (AZ)')}
                <input aria-label={`${defaults[k].label}: AZ`} value={value[k].label} maxLength={30} onChange={(e) => patch(k, { label: e.target.value })} className={selectCls} />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-muted">{L('Ad (KK)', 'Атауы (KK)', 'Name (KK)')}
                <input aria-label={`${defaults[k].label}: KK`} value={value[k].i18n?.kk ?? ''} maxLength={30} onChange={(e) => patch(k, { i18n: { ...value[k].i18n, kk: e.target.value } })} placeholder={L('İxtiyari tərcümə', 'Қосымша аударма', 'Optional translation')} className={selectCls} />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-muted">{L('Ad (EN)', 'Атауы (EN)', 'Name (EN)')}
                <input aria-label={`${defaults[k].label}: EN`} value={value[k].i18n?.en ?? ''} maxLength={30} onChange={(e) => patch(k, { i18n: { ...value[k].i18n, en: e.target.value } })} placeholder={L('İxtiyari tərcümə', 'Қосымша аударма', 'Optional translation')} className={selectCls} />
              </label>
            </div>
            <select aria-label={L(`${defaults[k].label}: rəng`, `${defaults[k].label}: түсі`, `${defaults[k].label}: color`)} value={value[k].tone} onChange={(e) => patch(k, { tone: e.target.value as CatTone })} className={selectCls}>
              {CAT_TONES.map((t) => <option key={t.value} value={t.value}>{tl(t.label)}</option>)}
            </select>
            <Badge tone={value[k].tone}>{value[k].label.trim() || defaults[k].label}</Badge>
          </li>
        ))}
      </ul>
      <div><Button variant="ghost" onClick={() => onChange(defaults)}><RotateCcw className="size-4" aria-hidden />{L("Standart", "Әдепкі", "Default")}</Button></div>
    </Panel>
  );
}

export function ContentTab({ draft, update }: TabProps) {
  useLang();
  const cats = draft.categories;
  const setCats = (p: Partial<CategoriesConfig>) => update((d) => ({ ...d, categories: { ...d.categories, ...p } }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CategoryRows title={L("Elan kateqoriyaları", "Хабарландыру санаттары", "Announcement categories")} keys={ANNOUNCEMENT_CAT_KEYS} value={cats.announcements} defaults={DEFAULT_CATEGORIES.announcements} onChange={(v) => setCats({ announcements: v })} />
      <CategoryRows title={L("Tədbir kateqoriyaları", "Іс-шара санаттары", "Event categories")} keys={EVENT_CAT_KEYS} value={cats.events} defaults={DEFAULT_CATEGORIES.events} onChange={(v) => setCats({ events: v })} />
    </div>
  );
}
