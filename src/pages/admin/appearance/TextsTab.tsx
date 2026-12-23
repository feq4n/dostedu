import { tl } from '@/lib/adminLabels';
import { L, useLang } from '@/lib/lang';
import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { TEXTS, TEXT_GROUPS, type TextDef } from '@/config/texts';
import { selectCls, Panel, type TabProps } from './shared';

function TextRow({ def, value, onChange }: { def: TextDef; value: string; onChange: (v: string) => void }) {
  const id = `txt-${def.key}`;
  const common = { id, value, placeholder: def.default, onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => onChange(e.target.value), maxLength: 600, className: selectCls };
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">{tl(def.label)}</label>
        {value && <button type="button" onClick={() => onChange('')} className="inline-flex min-h-8 items-center gap-1 rounded-md px-1.5 text-xs font-semibold text-muted hover:text-ink"><RotateCcw className="size-3" aria-hidden />{L("Standart", "Әдепкі", "Default")}</button>}
      </div>
      {def.multiline ? <textarea rows={2} {...common} className={`${selectCls} resize-y`} /> : <input type="text" {...common} />}
      {def.vars && <p className="text-xs text-muted">{L("Yer tutucular", "Орынбасарлар", "Placeholders")}: {def.vars.map((v) => `{${v}}`).join(', ')}</p>}
    </div>
  );
}

export function TextsTab({ draft, update }: TabProps) {
  useLang();
  const [q, setQ] = useState('');
  const query = q.trim().toLocaleLowerCase('az');
  const visible = useMemo(() => TEXTS.filter((d) => !query || [d.label, tl(d.label), d.default, draft.texts[d.key] ?? ''].some((x) => x.toLocaleLowerCase('az').includes(query))), [query, draft.texts]);
  const set = (key: string, value: string) => update((d) => {
    const texts = { ...d.texts };
    if (value) texts[key] = value; else delete texts[key];
    return { ...d, texts };
  });
  const changed = Object.keys(draft.texts).length;

  return (
    <div className="grid gap-6">
      <Panel title={L("Saytdakı mətnlər", "Сайт мәтіндері", "Site texts")} text={L("Boş buraxılan sahə standart mətni göstərir (sahənin içində boz rəngdə görünür). Elan, material və tədbirlərin məzmununu isə öz bölmələrindən idarə edirsiniz.", "Бос өріс әдепкі мәтінді көрсетеді (ол өрістің ішінде сұр түспен көрінеді). Хабарландырулар, материалдар және іс-шаралардың мазмұнын тиісті бөлімдерден басқарасыз.", "An empty field uses the default text shown in grey inside the field. Manage announcement, material, and event content in their respective sections.")}>
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label={L("Mətnlərdə axtarış", "Мәтіндерден іздеу", "Search texts")} placeholder={L("Mətnlərdə axtarın", "Мәтіндерден іздеңіз", "Search texts")} value={q} onChange={(e) => setQ(e.target.value)} className={`${selectCls} pl-9`} />
        </div>
        <p className="text-sm text-muted">{changed ? `${changed} ${L("mətn dəyişdirilib", "мәтін өзгертілді", "texts customized")}.` : L("Hələ heç bir mətn dəyişdirilməyib.", "Әзірге ешбір мәтін өзгертілмеген.", "No text has been customized yet.")}</p>
      </Panel>
      {TEXT_GROUPS.map((g) => {
        const rows = visible.filter((d) => d.group === g);
        if (!rows.length) return null;
        return (
          <Panel key={g} title={tl(g)}>
            <div className="grid gap-4 lg:grid-cols-2">
              {rows.map((d) => <TextRow key={d.key} def={d} value={draft.texts[d.key] ?? ''} onChange={(v) => set(d.key, v)} />)}
            </div>
          </Panel>
        );
      })}
      {!visible.length && <p className="text-muted">{L("Axtarışa uyğun mətn tapılmadı.", "Іздеуге сәйкес мәтін табылмады.", "No matching text was found.")}</p>}
    </div>
  );
}
