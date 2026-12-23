import { L, useLang } from '@/lib/lang';
import { useEffect, useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { Button, CheckField } from '@/components/ui';
import { DEFAULT_NAV, isSafeUrl, type NavItem } from '@/lib/siteConfig';
import { customPagesApi } from '@/services/customPages';
import { moveItem, newId, Panel, RowActions, selectCls, type TabProps } from './shared';

const KNOWN = ['/', '/announcements', '/materials', '/events', '/projects', '/culture', '/achievements', '/meetings', '/verify', '/about', '/staff', '/contact', '/login', '/register'];

export function NavTab({ draft, update }: TabProps) {
  useLang();
  const [pages, setPages] = useState<string[]>([]);
  useEffect(() => {
    let off = false;
    customPagesApi.list({ includeDrafts: true }).then((r) => { if (!off) setPages(r.map((p) => `/p/${p.slug}`)); }).catch(() => {});
    return () => { off = true; };
  }, []);
  const items = draft.nav;
  const set = (fn: (n: NavItem[]) => NavItem[]) => update((d) => ({ ...d, nav: fn(d.nav) }));
  const patch = (i: number, p: Partial<NavItem>) => set((n) => n.map((x, j) => (j === i ? { ...x, ...p } : x)));

  return (
    <Panel title={L("Yuxarı menyu", "Жоғарғы мәзір", "Top navigation")} text={L("İctimai saytın yuxarısındakı menyu. Sıranı dəyişin, elementləri gizlədin, silin və ya yeni keçid əlavə edin. Keçid daxili səhifə üçün /ünvan, xarici sayt üçün https:// ilə başlamalıdır (xarici keçidlər yeni pəncərədə açılır).", "Ашық сайттың жоғарғы мәзірі. Ретін өзгертіңіз, элементтерді жасырыңыз, жойыңыз немесе жаңа сілтеме қосыңыз. Ішкі бетке сілтеме /мекенжай, сыртқы сайтқа https:// арқылы басталуы керек (сыртқы сілтемелер жаңа терезеде ашылады).", "Navigation menu at the top of the public site. Reorder, hide, or remove items, or add a link. Internal paths must start with / and external URLs with https://; external links open in a new window.")}>
      <datalist id="nav-targets">{[...KNOWN, ...pages].map((u) => <option key={u} value={u} />)}</datalist>
      <ul className="grid gap-3">
        {items.map((n, i) => {
          const badUrl = !isSafeUrl(n.to.trim());
          return (
            <li key={n.id} className="grid gap-3 rounded-xl border border-line bg-surface-2/50 p-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-center">
              <input aria-label={L(`Menyu ${i + 1}: mətn`, `Мәзір ${i + 1}: мәтін`, `Menu ${i + 1}: label`)} value={n.label} maxLength={40} placeholder={L("Mətn", "Мәтін", "Label")} onChange={(e) => patch(i, { label: e.target.value })} className={selectCls} />
              <div>
                <input aria-label={L(`Menyu ${i + 1}: keçid`, `Мәзір ${i + 1}: сілтеме`, `Menu ${i + 1}: link`)} list="nav-targets" value={n.to} maxLength={300} placeholder={L('/ünvan və ya https://…', '/мекенжай немесе https://…', '/path or https://…')} onChange={(e) => patch(i, { to: e.target.value })} className={`${selectCls} ${badUrl ? 'border-danger' : ''}`} />
                {badUrl && <p role="alert" className="mt-1 text-xs font-semibold text-danger">{L('/ və ya https:// ilə başlamalıdır', '/ немесе https:// арқылы басталуы керек', 'Must start with / or https://')}</p>}
              </div>
              <CheckField label={L("Göstər", "Көрсету", "Show")} checked={n.visible} onChange={(e) => patch(i, { visible: e.target.checked })} />
              <RowActions name={n.label || L(`Menyu ${i + 1}`, `Мәзір ${i + 1}`, `Menu ${i + 1}`)} first={i === 0} last={i === items.length - 1}
                onUp={() => set((l) => moveItem(l, i, -1))} onDown={() => set((l) => moveItem(l, i, 1))} onRemove={() => set((l) => l.filter((_, j) => j !== i))} />
            </li>
          );
        })}
      </ul>
      {!items.length && <p className="text-sm text-muted">{L("Menyu boşdur: ictimai saytın yuxarısında keçid görünməyəcək.", "Мәзір бос: ашық сайттың жоғарғы жағында сілтемелер көрсетілмейді.", "The menu is empty; no links will appear at the top of the public site.")}</p>}
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" disabled={items.length >= 20} onClick={() => set((l) => [...l, { id: newId('n'), label: '', to: '/', visible: true }])}><Plus className="size-4" aria-hidden />{L("Keçid əlavə et", "Сілтеме қосу", "Add link")}</Button>
        <Button variant="ghost" onClick={() => set(() => DEFAULT_NAV)}><RotateCcw className="size-4" aria-hidden />{L("Standart menyunu bərpa et", "Әдепкі мәзірді қалпына келтіру", "Restore default menu")}</Button>
      </div>
    </Panel>
  );
}
