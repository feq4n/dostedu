import { TextArea } from '@/components/ui';
import { L } from '@/lib/lang';
import type { FormI18n } from '@/lib/formI18n';

/** Qazax və ingilis tərcümələri; `sources` — tərcümə ediləcək əsas mətnlər. */
export function Translations({ value, sources, onChange }: { value: FormI18n | undefined; sources: Record<string, string>; onChange: (v: FormI18n) => void }) {
  const names: Record<string, string> = { title: L('Başlıq', 'Тақырып', 'Title'), description: L('Təsvir', 'Сипаттама', 'Description'), label: L('Sual', 'Сұрақ', 'Question'), help: L('İzah', 'Түсіндірме', 'Help text'), options: L('Variantlar (eyni sıra ilə, hər sətirdə biri)', 'Нұсқалар (сол ретпен, әр жолда біреу)', 'Options (same order, one per line)') };
  return (
    <details className="rounded-xl border border-line p-3">
      <summary className="cursor-pointer text-sm font-semibold">{L('Tərcümələr (qazax, ingilis)', 'Аудармалар (қазақша, ағылшынша)', 'Translations (Kazakh, English)')}</summary>
      {(['kk', 'en'] as const).map((lang) => (
        <div key={lang} className="mt-3 grid gap-3">
          <p className="text-sm font-bold">{lang === 'kk' ? 'Қазақша' : 'English'}</p>
          {Object.entries(sources).filter(([, src]) => src.trim()).map(([key, src]) => (
            <TextArea key={key} label={names[key] ?? key} hint={src} rows={key === 'options' ? 4 : 2} value={value?.[lang]?.[key] ?? ''}
              onChange={(e) => onChange({ ...value, [lang]: { ...value?.[lang], [key]: e.target.value } })} />
          ))}
        </div>
      ))}
    </details>
  );
}
